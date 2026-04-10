from uuid import uuid4


class ValidationService:
    def run_walk_forward(self, strategy_id: str, windows: int) -> dict:
        return {
            "validation_id": str(uuid4()),
            "strategy_id": strategy_id,
            "type": "walk_forward",
            "windows": windows,
            "status": "accepted",
            "note": "Sprint 1 stub response",
        }

    def run_leakage_check(self, strategy_id: str) -> dict:
        return {
            "validation_id": str(uuid4()),
            "strategy_id": strategy_id,
            "type": "leakage_check",
            "status": "accepted",
            "note": "Sprint 1 stub response",
        }
