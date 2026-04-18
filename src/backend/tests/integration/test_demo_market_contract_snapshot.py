from app.api.v1.market_series import _build_demo_market_service
from app.schemas.demo_market import DemoMarketSeriesPayload


def test_demo_market_response_contract_snapshot_shape() -> None:
    service = _build_demo_market_service()
    assert service is not None

    payload = DemoMarketSeriesPayload.model_validate(
        {
            "field": "close",
            "range": "1Y",
            "interval": "1d",
            "series": [
                {
                    "symbol": "SPY",
                    "display_name": "SPY",
                    "currency": "USD",
                    "provider": "yahoo",
                    "points": [
                        {"date": "2026-01-02", "value": 580.12},
                        {"date": "2026-01-03", "value": 578.44},
                    ],
                    "metadata": {
                        "requested_field": "close",
                        "served_field": "close",
                        "point_count": 2,
                        "lag_days": 3,
                        "partial": False,
                    },
                }
            ],
            "warnings": [
                {
                    "symbol": "^TNX",
                    "code": "field_unavailable",
                    "message": "Requested field volume unavailable; served close instead.",
                }
            ],
        }
    )

    assert payload.model_dump() == {
        "field": "close",
        "range": "1Y",
        "interval": "1d",
        "series": [
            {
                "symbol": "SPY",
                "display_name": "SPY",
                "currency": "USD",
                "provider": "yahoo",
                "points": [
                    {"date": "2026-01-02", "value": 580.12},
                    {"date": "2026-01-03", "value": 578.44},
                ],
                "metadata": {
                    "requested_field": "close",
                    "served_field": "close",
                    "point_count": 2,
                    "lag_days": 3,
                    "partial": False,
                },
            }
        ],
        "warnings": [
            {
                "symbol": "^TNX",
                "code": "field_unavailable",
                "message": "Requested field volume unavailable; served close instead.",
            }
        ],
    }
