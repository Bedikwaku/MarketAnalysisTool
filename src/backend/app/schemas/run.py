from datetime import datetime

from pydantic import BaseModel, Field


class RunCreate(BaseModel):
    project_id: str
    strategy_id: str
    config: dict = Field(default_factory=dict)


class RunOut(BaseModel):
    id: str
    project_id: str
    strategy_id: str
    status: str
    dataset_version: str
    config_hash: str
    seed: int
    config: dict
    metrics: dict
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
