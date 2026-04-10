from datetime import datetime

from pydantic import BaseModel, Field


class StrategyCreate(BaseModel):
    name: str = Field(min_length=1, max_length=128)
    description: str | None = None
    code: str | None = None


class StrategyOut(BaseModel):
    id: str
    project_id: str
    name: str
    description: str | None
    code: str | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
