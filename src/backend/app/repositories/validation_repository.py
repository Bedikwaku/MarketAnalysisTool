from sqlalchemy.orm import Session

from app.db.models.validation_run import ValidationRun


class ValidationRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create(
        self,
        *,
        strategy_id: str,
        validation_type: str,
        request_summary: dict,
    ) -> ValidationRun:
        record = ValidationRun(
            strategy_id=strategy_id,
            validation_type=validation_type,
            status="accepted",
            request_summary=request_summary,
            result={"status": "pending"},
        )
        self.db.add(record)
        self.db.commit()
        self.db.refresh(record)
        return record
