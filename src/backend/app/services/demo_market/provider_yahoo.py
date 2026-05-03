import json
import logging
from time import sleep
from urllib.error import HTTPError, URLError
from urllib.parse import quote_plus
import httpx

from app.schemas.demo_market import (
    DEMO_MARKET_ERROR_PROVIDER_UNAVAILABLE,
    DemoMarketInterval,
    DemoMarketRange,
)
from app.services.demo_market.contracts import (
    DemoMarketProvider,
    DemoMarketProviderFailure,
    DemoMarketProviderResult,
    DemoMarketProviderSeries,
    DemoMarketRawBar,
)

_PERIOD_BY_RANGE: dict[DemoMarketRange, str] = {
    DemoMarketRange.ONE_MONTH: "1mo",
    DemoMarketRange.THREE_MONTHS: "3mo",
    DemoMarketRange.SIX_MONTHS: "6mo",
    DemoMarketRange.ONE_YEAR: "1y",
    DemoMarketRange.THREE_YEARS: "3y",
    DemoMarketRange.FIVE_YEARS: "5y",
    DemoMarketRange.ALL: "max",
}

_RETRYABLE_HTTP_STATUS_CODES = {429, 500, 502, 503, 504}
_USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 MarketAnalysisTool/0.1"
)

logger = logging.getLogger(__name__)


class YahooDemoMarketProvider(DemoMarketProvider):
    provider_name = "yahoo"

    def __init__(self, *, timeout_seconds: float = 12.0) -> None:
        self.timeout_seconds = timeout_seconds
        self._client = httpx.Client(
            headers={"User-Agent": _USER_AGENT},
            timeout=self.timeout_seconds,
            limits=httpx.Limits(max_keepalive_connections=10, max_connections=20),
        )

    def fetch(
        self,
        *,
        symbols: list[str],
        data_range: DemoMarketRange,
        interval: DemoMarketInterval,
    ) -> DemoMarketProviderResult:
        result = DemoMarketProviderResult()

        for symbol in symbols:
            try:
                series = self._fetch_symbol(symbol=symbol, data_range=data_range, interval=interval)
            except RuntimeError as exc:
                result.failures.append(
                    DemoMarketProviderFailure(
                        symbol=symbol,
                        code=DEMO_MARKET_ERROR_PROVIDER_UNAVAILABLE,
                        message=str(exc),
                    )
                )
                continue
            result.series.append(series)

        return result

    def _fetch_symbol(
        self,
        *,
        symbol: str,
        data_range: DemoMarketRange,
        interval: DemoMarketInterval,
    ) -> DemoMarketProviderSeries:
        payload = self._load_payload(symbol=symbol, data_range=data_range, interval=interval)
        return self._to_series(symbol=symbol, payload=payload)

    def _load_payload(
        self,
        *,
        symbol: str,
        data_range: DemoMarketRange,
        interval: DemoMarketInterval,
    ) -> dict:
        attempt = 1
        last_error: Exception | None = None

        while attempt <= 3:
            try:
                return self._load_payload_once(
                    symbol=symbol,
                    data_range=data_range,
                    interval=interval,
                )
            except json.JSONDecodeError as exc:
                raise RuntimeError(f"Yahoo response was invalid JSON for symbol {symbol}.") from exc
            except RuntimeError:
                raise
            except (HTTPError, URLError, TimeoutError) as exc:
                last_error = exc
                if attempt == 3 or not self._is_retryable_transport_error(exc):
                    break
                sleep(0.2 * attempt)
                attempt += 1
                continue
            except Exception as exc:
                raise RuntimeError(f"Yahoo request failed for symbol {symbol}.") from exc

        raise RuntimeError(f"Yahoo request failed for symbol {symbol}.") from last_error

    def _load_payload_once(
        self,
        *,
        symbol: str,
        data_range: DemoMarketRange,
        interval: DemoMarketInterval,
    ) -> dict:
        url = self._build_url(symbol=symbol, data_range=data_range, interval=interval)
        logger.debug("Fetching Yahoo market data symbol=%s url=%s", symbol, url)
        response = self._client.get(url)
        try:
            response.raise_for_status()
        except httpx.HTTPStatusError as exc:
            status = exc.response.status_code
            message = f"Yahoo provider HTTP error {status} for symbol {symbol}."
            raise RuntimeError(message) from exc

        data = response.json()

        chart = data.get("chart") or {}
        chart_error = chart.get("error")
        if chart_error:
            message = chart_error.get("description") or f"Yahoo provider returned an error for symbol {symbol}."
            raise RuntimeError(message)

        results = chart.get("result") or []
        if not results:
            raise RuntimeError(f"Yahoo provider returned no results for symbol {symbol}.")

        return results[0]

    @staticmethod
    def _is_retryable_transport_error(
        error: HTTPError | URLError | TimeoutError | httpx.HTTPStatusError | httpx.TransportError,
    ) -> bool:
        if isinstance(error, HTTPError):
            return error.code in _RETRYABLE_HTTP_STATUS_CODES
        if isinstance(error, httpx.HTTPStatusError):
            response = getattr(error, "response", None)
            return bool(response and response.status_code in _RETRYABLE_HTTP_STATUS_CODES)
        if isinstance(error, httpx.TransportError):
            return True
        return isinstance(error, (URLError, TimeoutError))

    def _to_series(self, *, symbol: str, payload: dict) -> DemoMarketProviderSeries:
        meta = payload.get("meta") or {}
        timestamps = payload.get("timestamp") or []
        indicators = payload.get("indicators") or {}
        quote_values = indicators.get("quote") or [{}]
        quote = quote_values[0] if quote_values else {}

        opens = quote.get("open") or []
        highs = quote.get("high") or []
        lows = quote.get("low") or []
        closes = quote.get("close") or []
        volumes = quote.get("volume") or []

        bars: list[DemoMarketRawBar] = []
        for index, timestamp in enumerate(timestamps):
            bars.append(
                DemoMarketRawBar(
                    timestamp=int(timestamp),
                    open=self._coerce_number(values=opens, index=index),
                    high=self._coerce_number(values=highs, index=index),
                    low=self._coerce_number(values=lows, index=index),
                    close=self._coerce_number(values=closes, index=index),
                    volume=self._coerce_number(values=volumes, index=index),
                )
            )

        display_name = (
            meta.get("longName")
            or meta.get("shortName")
            or meta.get("symbol")
            or symbol
        )
        currency = meta.get("currency") or "USD"

        return DemoMarketProviderSeries(
            symbol=symbol,
            display_name=display_name,
            currency=currency,
            provider=self.provider_name,
            bars=bars,
        )

    @staticmethod
    def _coerce_number(*, values: list, index: int) -> float | None:
        if index >= len(values):
            return None
        value = values[index]
        if value is None:
            return None
        return float(value)

    @staticmethod
    def _build_url(
        *,
        symbol: str,
        data_range: DemoMarketRange,
        interval: DemoMarketInterval,
    ) -> str:
        encoded_symbol = quote_plus(symbol)
        period = _PERIOD_BY_RANGE[data_range]
        return (
            "https://query1.finance.yahoo.com/v8/finance/chart/"
            f"{encoded_symbol}?interval={interval.value}&range={period}&events=history"
        )
