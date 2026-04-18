from enum import Enum
from typing import Literal, Sequence

from pydantic import BaseModel, Field, field_validator

from app.errors.http_handlers import ApiError

DEMO_MARKET_ALLOWED_SYMBOLS: tuple[str, ...] = (
    "GC=F",
    "^TNX",
    "SPY",
    "BZ=F",
    "CL=F",
    "^FCHI",
    "EURUSD=X",
    "BTC-USD",
)

DEMO_MARKET_ERROR_INVALID_SYMBOL = "invalid_symbol"
DEMO_MARKET_ERROR_INVALID_FIELD = "invalid_field"
DEMO_MARKET_ERROR_INVALID_RANGE = "invalid_range"
DEMO_MARKET_ERROR_INVALID_INTERVAL = "invalid_interval"
DEMO_MARKET_ERROR_PROVIDER_UNAVAILABLE = "provider_unavailable"
DEMO_MARKET_ERROR_ALL_SYMBOLS_FAILED = "all_symbols_failed"


class DemoMarketField(str, Enum):
    OPEN = "open"
    CLOSE = "close"
    VOLUME = "volume"


class DemoMarketRange(str, Enum):
    ONE_MONTH = "1M"
    THREE_MONTHS = "3M"
    SIX_MONTHS = "6M"
    ONE_YEAR = "1Y"
    THREE_YEARS = "3Y"
    FIVE_YEARS = "5Y"
    ALL = "ALL"


class DemoMarketInterval(str, Enum):
    ONE_DAY = "1d"


class DemoMarketPoint(BaseModel):
    date: str
    value: float


class DemoMarketSeriesMetadata(BaseModel):
    requested_field: DemoMarketField
    served_field: DemoMarketField
    point_count: int
    lag_days: int
    partial: bool


class DemoMarketSeriesItem(BaseModel):
    symbol: str
    display_name: str
    currency: str
    provider: str
    points: list[DemoMarketPoint] = Field(default_factory=list)
    metadata: DemoMarketSeriesMetadata


class DemoMarketWarning(BaseModel):
    symbol: str
    code: str
    message: str


class DemoMarketSeriesPayload(BaseModel):
    field: DemoMarketField
    range: DemoMarketRange
    interval: DemoMarketInterval
    series: list[DemoMarketSeriesItem] = Field(default_factory=list)
    warnings: list[DemoMarketWarning] = Field(default_factory=list)


class DemoMarketSeriesQuery(BaseModel):
    mode: Literal["demo"]
    symbols: list[str] = Field(min_length=1)
    field: DemoMarketField = DemoMarketField.CLOSE
    range: DemoMarketRange = DemoMarketRange.ONE_YEAR
    interval: DemoMarketInterval = DemoMarketInterval.ONE_DAY

    @field_validator("symbols", mode="before")
    @classmethod
    def split_symbols_csv(cls, value: str | Sequence[str]) -> list[str]:
        if isinstance(value, str):
            return [item.strip() for item in value.split(",") if item.strip()]
        return [item.strip() for item in value if item.strip()]


def parse_symbols_csv(symbols: str | Sequence[str]) -> list[str]:
    if isinstance(symbols, str):
        values = [item.strip() for item in symbols.split(",") if item.strip()]
    else:
        values = [item.strip() for item in symbols if item.strip()]

    if not values:
        raise ApiError(
            status_code=400,
            code=DEMO_MARKET_ERROR_INVALID_SYMBOL,
            message="At least one symbol is required in demo mode.",
            details={"invalid_symbols": []},
        )

    invalid_symbols = [item for item in values if item not in DEMO_MARKET_ALLOWED_SYMBOLS]
    if invalid_symbols:
        raise ApiError(
            status_code=400,
            code=DEMO_MARKET_ERROR_INVALID_SYMBOL,
            message="One or more symbols are not allowed in demo mode.",
            details={"invalid_symbols": invalid_symbols},
        )

    return values


def parse_field(value: str | None) -> DemoMarketField:
    if value is None:
        return DemoMarketField.CLOSE

    try:
        return DemoMarketField(value)
    except ValueError as exc:
        raise ApiError(
            status_code=400,
            code=DEMO_MARKET_ERROR_INVALID_FIELD,
            message="Query parameter field is invalid.",
            details={"received": value, "allowed": [item.value for item in DemoMarketField]},
        ) from exc


def parse_range(value: str | None) -> DemoMarketRange:
    if value is None:
        return DemoMarketRange.ONE_YEAR

    try:
        return DemoMarketRange(value)
    except ValueError as exc:
        raise ApiError(
            status_code=400,
            code=DEMO_MARKET_ERROR_INVALID_RANGE,
            message="Query parameter range is invalid.",
            details={"received": value, "allowed": [item.value for item in DemoMarketRange]},
        ) from exc


def parse_interval(value: str | None) -> DemoMarketInterval:
    if value is None:
        return DemoMarketInterval.ONE_DAY

    try:
        return DemoMarketInterval(value)
    except ValueError as exc:
        raise ApiError(
            status_code=400,
            code=DEMO_MARKET_ERROR_INVALID_INTERVAL,
            message="Query parameter interval is invalid.",
            details={"received": value, "allowed": [item.value for item in DemoMarketInterval]},
        ) from exc
