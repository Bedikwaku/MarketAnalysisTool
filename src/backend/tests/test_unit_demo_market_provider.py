import json
from typing import Any
from urllib.error import URLError
from urllib.request import Request

from app.schemas.demo_market import DemoMarketInterval, DemoMarketRange
from app.services import demo_market
from app.services.demo_market.provider_yahoo import YahooDemoMarketProvider


class _FakeResponse:
    def __init__(self, payload: str) -> None:
        self._payload = payload

    def read(self) -> bytes:
        return self._payload.encode("utf-8")

    def __enter__(self) -> "_FakeResponse":
        return self

    def __exit__(self, exc_type, exc, tb) -> None:
        return None


def _success_chart_payload() -> str:
    return json.dumps(
        {
            "chart": {
                "result": [
                    {
                        "meta": {
                            "symbol": "SPY",
                            "shortName": "SPDR S&P 500 ETF",
                            "currency": "USD",
                        },
                        "timestamp": [1712534400, 1712620800],
                        "indicators": {
                            "quote": [
                                {
                                    "open": [520.12, 522.25],
                                    "close": [521.11, 523.47],
                                    "volume": [1000, None],
                                }
                            ]
                        },
                    }
                ],
                "error": None,
            }
        }
    )


def test_demo_market_package_exports_provider_types() -> None:
    assert demo_market.YahooDemoMarketProvider is YahooDemoMarketProvider


def test_yahoo_fetch_returns_series_payload(monkeypatch) -> None:
    monkeypatch.setattr(
        "app.services.demo_market.provider_yahoo.urlopen",
        lambda *_args, **_kwargs: _FakeResponse(_success_chart_payload()),
    )
    provider = YahooDemoMarketProvider(timeout_seconds=1.0)

    result = provider.fetch(
        symbols=["SPY"],
        data_range=DemoMarketRange.ONE_MONTH,
        interval=DemoMarketInterval.ONE_DAY,
    )

    assert len(result.series) == 1
    assert result.failures == []
    series = result.series[0]
    assert series.symbol == "SPY"
    assert series.display_name == "SPDR S&P 500 ETF"
    assert series.currency == "USD"
    assert series.provider == "yahoo"
    assert series.bars[0].open == 520.12
    assert series.bars[0].close == 521.11
    assert series.bars[0].volume == 1000.0
    assert series.bars[1].volume is None


def test_yahoo_fetch_sends_user_agent_header(monkeypatch) -> None:
    captured_request = {"request": None}

    def fake_urlopen(request, timeout=None):
        captured_request["request"] = request
        assert timeout == 1.0
        return _FakeResponse(_success_chart_payload())

    monkeypatch.setattr("app.services.demo_market.provider_yahoo.urlopen", fake_urlopen)
    provider = YahooDemoMarketProvider(timeout_seconds=1.0)

    result = provider.fetch(
        symbols=["SPY"],
        data_range=DemoMarketRange.ONE_MONTH,
        interval=DemoMarketInterval.ONE_DAY,
    )

    assert len(result.series) == 1
    request = captured_request["request"]
    assert isinstance(request, Request)
    assert request.get_header("User-agent") is not None
    assert "MarketAnalysisTool" in request.get_header("User-agent")


def test_yahoo_fetch_maps_symbol_failure_and_continues(monkeypatch) -> None:
    provider = YahooDemoMarketProvider()

    def fake_fetch_symbol(*, symbol: str, data_range: Any, interval: Any):
        if symbol == "GC=F":
            raise RuntimeError("provider down")
        return provider._to_series(
            symbol=symbol,
            payload={
                "meta": {"symbol": symbol},
                "timestamp": [1712534400],
                "indicators": {"quote": [{"close": [200.0]}]},
            },
        )

    monkeypatch.setattr(provider, "_fetch_symbol", fake_fetch_symbol)

    result = provider.fetch(
        symbols=["GC=F", "SPY"],
        data_range=DemoMarketRange.ONE_MONTH,
        interval=DemoMarketInterval.ONE_DAY,
    )

    assert [item.symbol for item in result.series] == ["SPY"]
    assert len(result.failures) == 1
    assert result.failures[0].symbol == "GC=F"
    assert result.failures[0].code == "provider_unavailable"
    assert result.failures[0].message == "provider down"


def test_yahoo_load_payload_raises_for_network_failure(monkeypatch) -> None:
    def raise_network_error(*_args, **_kwargs):
        raise OSError("network")

    monkeypatch.setattr("app.services.demo_market.provider_yahoo.urlopen", raise_network_error)
    provider = YahooDemoMarketProvider()

    try:
        provider._load_payload(
            symbol="SPY",
            data_range=DemoMarketRange.ONE_MONTH,
            interval=DemoMarketInterval.ONE_DAY,
        )
        assert False, "expected RuntimeError"
    except RuntimeError as exc:
        assert str(exc) == "Yahoo request failed for symbol SPY."


def test_yahoo_load_payload_retries_transient_failures(monkeypatch) -> None:
    attempts = {"count": 0}

    def raise_transient_error(*_args, **_kwargs):
        attempts["count"] += 1
        if attempts["count"] < 3:
            raise URLError("temporary failure")
        return _FakeResponse(_success_chart_payload())

    monkeypatch.setattr("app.services.demo_market.provider_yahoo.urlopen", raise_transient_error)
    monkeypatch.setattr("app.services.demo_market.provider_yahoo.sleep", lambda *_args, **_kwargs: None)
    provider = YahooDemoMarketProvider(timeout_seconds=1.0)

    result = provider.fetch(
        symbols=["SPY"],
        data_range=DemoMarketRange.ONE_MONTH,
        interval=DemoMarketInterval.ONE_DAY,
    )

    assert attempts["count"] == 3
    assert len(result.series) == 1
    assert result.failures == []


def test_yahoo_load_payload_raises_for_invalid_json(monkeypatch) -> None:
    monkeypatch.setattr(
        "app.services.demo_market.provider_yahoo.urlopen",
        lambda *_args, **_kwargs: _FakeResponse("not-json"),
    )
    provider = YahooDemoMarketProvider()

    try:
        provider._load_payload(
            symbol="SPY",
            data_range=DemoMarketRange.ONE_MONTH,
            interval=DemoMarketInterval.ONE_DAY,
        )
        assert False, "expected RuntimeError"
    except RuntimeError as exc:
        assert str(exc) == "Yahoo response was invalid JSON for symbol SPY."


def test_yahoo_load_payload_raises_for_provider_error_payload(monkeypatch) -> None:
    payload = json.dumps(
        {
            "chart": {
                "result": None,
                "error": {"description": "No data found"},
            }
        }
    )
    monkeypatch.setattr(
        "app.services.demo_market.provider_yahoo.urlopen",
        lambda *_args, **_kwargs: _FakeResponse(payload),
    )
    provider = YahooDemoMarketProvider()

    try:
        provider._load_payload(
            symbol="SPY",
            data_range=DemoMarketRange.ONE_MONTH,
            interval=DemoMarketInterval.ONE_DAY,
        )
        assert False, "expected RuntimeError"
    except RuntimeError as exc:
        assert str(exc) == "No data found"


def test_yahoo_load_payload_raises_for_empty_results(monkeypatch) -> None:
    payload = json.dumps({"chart": {"result": [], "error": None}})
    monkeypatch.setattr(
        "app.services.demo_market.provider_yahoo.urlopen",
        lambda *_args, **_kwargs: _FakeResponse(payload),
    )
    provider = YahooDemoMarketProvider()

    try:
        provider._load_payload(
            symbol="SPY",
            data_range=DemoMarketRange.ONE_MONTH,
            interval=DemoMarketInterval.ONE_DAY,
        )
        assert False, "expected RuntimeError"
    except RuntimeError as exc:
        assert str(exc) == "Yahoo provider returned no results for symbol SPY."


def test_yahoo_to_series_uses_defaults_for_display_name_and_currency() -> None:
    provider = YahooDemoMarketProvider()

    series = provider._to_series(
        symbol="EURUSD=X",
        payload={
            "meta": {"symbol": "EURUSD=X"},
            "timestamp": [1712534400],
            "indicators": {"quote": [{}]},
        },
    )

    assert series.display_name == "EURUSD=X"
    assert series.currency == "USD"
    assert series.bars[0].open is None
    assert series.bars[0].close is None
    assert series.bars[0].volume is None


def test_yahoo_build_url_uses_range_mapping_and_encodes_symbol() -> None:
    url = YahooDemoMarketProvider._build_url(
        symbol="EURUSD=X",
        data_range=DemoMarketRange.THREE_MONTHS,
        interval=DemoMarketInterval.ONE_DAY,
    )

    assert "EURUSD%3DX" in url
    assert "range=3mo" in url
    assert "interval=1d" in url
