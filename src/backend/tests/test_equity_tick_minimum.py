from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.models import EquityTickPriceMinimum


def test_equity_tick_minimum_accepts_valid_payload() -> None:
    payload = EquityTickPriceMinimum(
        symbol="AAPL",
        ts_event_utc=datetime(2026, 4, 10, 14, 30, tzinfo=timezone.utc),
        price=198.42,
    )

    assert payload.symbol == "AAPL"
    assert payload.price == 198.42


def test_equity_tick_minimum_rejects_non_uppercase_symbol() -> None:
    with pytest.raises(ValidationError):
        EquityTickPriceMinimum(
            symbol="Aapl",
            ts_event_utc=datetime(2026, 4, 10, 14, 30, tzinfo=timezone.utc),
            price=198.42,
        )


def test_equity_tick_minimum_rejects_non_utc_timestamp() -> None:
    with pytest.raises(ValidationError):
        EquityTickPriceMinimum(
            symbol="AAPL",
            ts_event_utc=datetime(2026, 4, 10, 14, 30),
            price=198.42,
        )


def test_equity_tick_minimum_rejects_non_positive_price() -> None:
    with pytest.raises(ValidationError):
        EquityTickPriceMinimum(
            symbol="AAPL",
            ts_event_utc=datetime(2026, 4, 10, 14, 30, tzinfo=timezone.utc),
            price=0,
        )


def test_equity_tick_minimum_rejects_timezone_aware_non_utc_timestamp() -> None:
    with pytest.raises(ValidationError):
        EquityTickPriceMinimum(
            symbol="AAPL",
            ts_event_utc=datetime(2026, 4, 10, 14, 30, tzinfo=timezone(timedelta(hours=1))),
            price=198.42,
        )
