from collections.abc import Generator

from fastapi import Request
from sqlalchemy.orm import Session

from app.db.session import get_db_session


def get_db() -> Generator[Session, None, None]:
    yield from get_db_session()


def get_request_id(request: Request) -> str:
    return getattr(request.state, "request_id", "")
