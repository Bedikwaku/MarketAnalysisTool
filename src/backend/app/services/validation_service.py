from sqlalchemy.orm import Session

from app.repositories.validation_repository import ValidationRepository


class ValidationService:
    def __init__(self, db: Session) -> None:
        self.validation_repository = ValidationRepository(db)

    def run_walk_forward(self, strategy_id: str, windows: int) -> dict:
        request_summary = {"windows": windows}
        record = self.validation_repository.create(
            strategy_id=strategy_id,
            validation_type="walk_forward",
            request_summary=request_summary,
        )
        return {
            "validation_id": record.id,
            "strategy_id": record.strategy_id,
            "type": record.validation_type,
            "status": record.status,
            "request_summary": record.request_summary,
            "result": record.result,
            "created_at": record.created_at,
        }

    def run_leakage_check(self, strategy_id: str) -> dict:
        record = self.validation_repository.create(
            strategy_id=strategy_id,
            validation_type="leakage_check",
            request_summary={"check": "leakage"},
        )
        return {
            "validation_id": record.id,
            "strategy_id": record.strategy_id,
            "type": record.validation_type,
            "status": record.status,
            "request_summary": record.request_summary,
            "result": record.result,
            "created_at": record.created_at,
        }
