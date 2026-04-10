from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.idempotency_key import IdempotencyKey


class IdempotencyService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_saved_response(self, *, key: str, endpoint: str) -> dict | None:
        stmt = select(IdempotencyKey).where(
            IdempotencyKey.key == key,
            IdempotencyKey.endpoint == endpoint,
        )
        record = self.db.scalar(stmt)
        if record is None:
            return None
        return record.response_body

    def save_response(
        self,
        *,
        key: str,
        endpoint: str,
        resource_type: str,
        resource_id: str,
        response_body: dict,
    ) -> None:
        record = IdempotencyKey(
            key=key,
            endpoint=endpoint,
            resource_type=resource_type,
            resource_id=resource_id,
            response_body=response_body,
        )
        self.db.add(record)
        self.db.commit()
