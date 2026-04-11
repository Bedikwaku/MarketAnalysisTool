from datetime import datetime

from pydantic import BaseModel, Field


class WalkForwardRequest(BaseModel):
    strategy_id: str = Field(min_length=1)
    windows: int = Field(ge=1)


class LeakageCheckRequest(BaseModel):
    strategy_id: str = Field(min_length=1)


class ValidationRunOut(BaseModel):
    validation_id: str
    strategy_id: str
    type: str
    status: str
    request_summary: dict
    result: dict
    created_at: datetime
