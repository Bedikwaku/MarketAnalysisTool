import json
from urllib.parse import quote_plus
from urllib.request import urlopen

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


class YahooDemoMarketProvider(DemoMarketProvider):
    provider_name = "yahoo"

    def __init__(self, *, timeout_seconds: float = 8.0) -> None:
        self.timeout_seconds = timeout_seconds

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
        url = self._build_url(symbol=symbol, data_range=data_range, interval=interval)
        try:
            with urlopen(url, timeout=self.timeout_seconds) as response:
                body = response.read().decode("utf-8")
        except Exception as exc:
            raise RuntimeError(f"Yahoo request failed for symbol {symbol}.") from exc

        try:
            data = json.loads(body)
        except json.JSONDecodeError as exc:
            raise RuntimeError(f"Yahoo response was invalid JSON for symbol {symbol}.") from exc

        chart = data.get("chart") or {}
        chart_error = chart.get("error")
        if chart_error:
            message = chart_error.get("description") or f"Yahoo provider returned an error for symbol {symbol}."
            raise RuntimeError(message)

        results = chart.get("result") or []
        if not results:
            raise RuntimeError(f"Yahoo provider returned no results for symbol {symbol}.")

        return results[0]

    def _to_series(self, *, symbol: str, payload: dict) -> DemoMarketProviderSeries:
        meta = payload.get("meta") or {}
        timestamps = payload.get("timestamp") or []
        indicators = payload.get("indicators") or {}
        quote_values = indicators.get("quote") or [{}]
        quote = quote_values[0] if quote_values else {}

        opens = quote.get("open") or []
        closes = quote.get("close") or []
        volumes = quote.get("volume") or []

        bars: list[DemoMarketRawBar] = []
        for index, timestamp in enumerate(timestamps):
            bars.append(
                DemoMarketRawBar(
                    timestamp=int(timestamp),
                    open=self._coerce_number(values=opens, index=index),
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
