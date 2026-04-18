import pytest
from pydantic import ValidationError

from app.errors.http_handlers import ApiError
from app.schemas.demo_market import (
    DEMO_MARKET_ALLOWED_SYMBOLS,
    DemoMarketField,
    DemoMarketInterval,
    DemoMarketRange,
    DemoMarketSeriesQuery,
    parse_field,
    parse_interval,
    parse_range,
    parse_symbols_csv,
)


def test_query_defaults_are_applied() -> None:
    query = DemoMarketSeriesQuery(mode="demo", symbols="SPY,BTC-USD")

    assert query.mode == "demo"
    assert query.symbols == ["SPY", "BTC-USD"]
    assert query.field == DemoMarketField.CLOSE
    assert query.range == DemoMarketRange.ONE_YEAR
    assert query.interval == DemoMarketInterval.ONE_DAY


def test_query_requires_demo_mode_literal() -> None:
    with pytest.raises(ValidationError):
        DemoMarketSeriesQuery(mode="live", symbols="SPY")


def test_query_accepts_symbols_sequence() -> None:
    query = DemoMarketSeriesQuery(mode="demo", symbols=["SPY", "BTC-USD"])

    assert query.symbols == ["SPY", "BTC-USD"]


def test_parse_symbols_csv_rejects_invalid_symbols_with_structured_details() -> None:
    with pytest.raises(ApiError) as exc:
        parse_symbols_csv("SPY,INVALID")

    assert exc.value.status_code == 400
    assert exc.value.code == "invalid_symbol"
    assert exc.value.details == {"invalid_symbols": ["INVALID"]}


def test_parse_symbols_csv_rejects_empty_symbol_list() -> None:
    with pytest.raises(ApiError) as exc:
        parse_symbols_csv(" , ")

    assert exc.value.status_code == 400
    assert exc.value.code == "invalid_symbol"
    assert exc.value.details == {"invalid_symbols": []}


def test_parse_symbols_csv_accepts_all_whitelisted_symbols() -> None:
    payload = ",".join(DEMO_MARKET_ALLOWED_SYMBOLS)

    symbols = parse_symbols_csv(payload)

    assert symbols == list(DEMO_MARKET_ALLOWED_SYMBOLS)


def test_parse_symbols_csv_accepts_sequence_input() -> None:
    symbols = parse_symbols_csv(["SPY", "BTC-USD"])

    assert symbols == ["SPY", "BTC-USD"]


def test_parse_field_returns_default_when_missing() -> None:
    assert parse_field(None) == DemoMarketField.CLOSE


def test_parse_field_rejects_invalid_value_with_error_code() -> None:
    with pytest.raises(ApiError) as exc:
        parse_field("adj_close")

    assert exc.value.status_code == 400
    assert exc.value.code == "invalid_field"


def test_parse_range_rejects_invalid_value_with_error_code() -> None:
    with pytest.raises(ApiError) as exc:
        parse_range("10Y")

    assert exc.value.status_code == 400
    assert exc.value.code == "invalid_range"


def test_parse_range_returns_default_when_missing() -> None:
    assert parse_range(None) == DemoMarketRange.ONE_YEAR


def test_parse_interval_rejects_invalid_value_with_error_code() -> None:
    with pytest.raises(ApiError) as exc:
        parse_interval("1h")

    assert exc.value.status_code == 400
    assert exc.value.code == "invalid_interval"


def test_parse_interval_returns_default_when_missing() -> None:
    assert parse_interval(None) == DemoMarketInterval.ONE_DAY
