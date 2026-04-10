from datetime import datetime, timezone

from pydantic import BaseModel, ConfigDict, Field, field_validator


class EquityTickPriceMinimum(BaseModel):
    """Absolute minimum equity tick payload required by the platform."""

    model_config = ConfigDict(str_strip_whitespace=True)

    symbol: str = Field(min_length=1)
    ts_event_utc: datetime
    price: float = Field(gt=0)

    @field_validator("symbol")
    @classmethod
    def validate_symbol(cls, value: str) -> str:
        normalized = value.upper()
        if normalized != value:
            raise ValueError("symbol must be uppercase")
        return value

    @field_validator("ts_event_utc")
    @classmethod
    def validate_utc_timestamp(cls, value: datetime) -> datetime:
        if value.tzinfo is None:
            raise ValueError("ts_event_utc must be timezone-aware UTC")
        if value.utcoffset() != timezone.utc.utcoffset(value):
            raise ValueError("ts_event_utc must be UTC")
        return value
