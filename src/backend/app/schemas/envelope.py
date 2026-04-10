from typing import Any

from pydantic import BaseModel

from app.schemas.error import ErrorPayload


class MetaPayload(BaseModel):
    request_id: str


class ApiEnvelope(BaseModel):
    data: Any | None = None
    meta: MetaPayload
    error: ErrorPayload | None = None


def success_envelope(data: Any, request_id: str) -> dict[str, Any]:
    return {
        "data": data,
        "meta": {"request_id": request_id},
        "error": None,
    }


def error_envelope(
    request_id: str,
    code: str,
    message: str,
    details: dict[str, Any] | None = None,
) -> dict[str, Any]:
    return {
        "data": None,
        "meta": {"request_id": request_id},
        "error": {
            "code": code,
            "message": message,
            "details": details,
        },
    }
