from datetime import UTC, date, datetime

from app.errors.http_handlers import ApiError
from app.schemas.demo_market import (
    DEMO_MARKET_ALLOWED_SYMBOLS,
    DEMO_MARKET_ERROR_ALL_SYMBOLS_FAILED,
    DemoMarketField,
    DemoMarketFillMethod,
    DemoMarketInterval,
    DemoMarketRange,
    DemoMarketSeriesItem,
    DemoMarketSeriesPayload,
    DemoMarketWarning,
)
from app.services.demo_market.cache import DemoMarketResponseCache
from app.services.demo_market.contracts import DemoMarketProvider
from app.services.demo_market.normalize import (
    build_series_metadata,
    build_stale_data_warning,
    normalize_points_from_bars,
)


class DemoMarketSeriesService:
    def __init__(
        self,
        *,
        provider: DemoMarketProvider,
        cache: DemoMarketResponseCache | None = None,
    ) -> None:
        self.provider = provider
        self.cache = cache or DemoMarketResponseCache()

    def get_series(
        self,
        *,
        symbols: list[str],
        field: DemoMarketField,
        data_range: DemoMarketRange,
        interval: DemoMarketInterval,
        fill_method: DemoMarketFillMethod = DemoMarketFillMethod.BACKFILL,
        request_date: date | None = None,
    ) -> DemoMarketSeriesPayload:
        effective_date = request_date or datetime.now(tz=UTC).date()
        cache_key = self._cache_key(
            symbols=symbols,
            field=field,
            data_range=data_range,
            interval=interval,
            fill_method=fill_method,
        )

        cached = self.cache.get(cache_key)
        if cached is not None:
            return cached

        provider_result = self.provider.fetch(
            symbols=symbols,
            data_range=data_range,
            interval=interval,
        )

        series_by_symbol = {item.symbol: item for item in provider_result.series}
        failure_by_symbol = {item.symbol: item for item in provider_result.failures}

        payload_series: list[DemoMarketSeriesItem] = []
        warnings: list[DemoMarketWarning] = []

        for symbol in symbols:
            provider_series = series_by_symbol.get(symbol)
            if provider_series is None:
                failure = failure_by_symbol.get(symbol)
                if failure is not None:
                    warnings.append(
                        DemoMarketWarning(
                            symbol=symbol,
                            code=failure.code,
                            message=failure.message,
                        )
                    )
                continue

            points = normalize_points_from_bars(bars=provider_series.bars, field=field)
            served_field = field
            fallback_used = False

            if not points and field != DemoMarketField.CLOSE and symbol in DEMO_MARKET_ALLOWED_SYMBOLS:
                points = normalize_points_from_bars(
                    bars=provider_series.bars,
                    field=DemoMarketField.CLOSE,
                )
                if points:
                    served_field = DemoMarketField.CLOSE
                    fallback_used = True
                    warnings.append(
                        DemoMarketWarning(
                            symbol=symbol,
                            code="field_unavailable",
                            message=(
                                f"Requested field {field.value} unavailable; served close instead."
                            ),
                        )
                    )

            if not points:
                warnings.append(
                    DemoMarketWarning(
                        symbol=symbol,
                        code="field_unavailable",
                        message=f"Requested field {field.value} unavailable for symbol {symbol}.",
                    )
                )
                continue

            metadata = build_series_metadata(
                requested_field=field,
                served_field=served_field,
                points=points,
                request_date=effective_date,
            )
            if fallback_used:
                metadata.partial = True

            stale_warning = build_stale_data_warning(symbol=symbol, lag_days=metadata.lag_days)
            if stale_warning is not None:
                warnings.append(stale_warning)

            payload_series.append(
                DemoMarketSeriesItem(
                    symbol=symbol,
                    display_name=provider_series.display_name,
                    currency=provider_series.currency,
                    provider=provider_series.provider,
                    points=points,
                    metadata=metadata,
                )
            )

        if not payload_series:
            raise ApiError(
                status_code=503,
                code=DEMO_MARKET_ERROR_ALL_SYMBOLS_FAILED,
                message="No symbols could be served for this request.",
                details={"symbols": symbols},
            )

        payload = DemoMarketSeriesPayload(
            field=field,
            range=data_range,
            interval=interval,
            fill_method=fill_method,
            series=payload_series,
            warnings=warnings,
        )
        self.cache.set(cache_key, payload)
        return payload

    @staticmethod
    def _cache_key(
        *,
        symbols: list[str],
        field: DemoMarketField,
        data_range: DemoMarketRange,
        interval: DemoMarketInterval,
        fill_method: DemoMarketFillMethod,
    ) -> tuple:
        return (tuple(symbols), field.value, data_range.value, interval.value, fill_method.value)
