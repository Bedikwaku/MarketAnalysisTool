from datetime import datetime

from pydantic import BaseModel, Field


class PaperAccountCreate(BaseModel):
    provider: str = Field(min_length=1)
    label: str = Field(min_length=1)


class PaperDeploymentCreate(BaseModel):
    account_id: str = Field(min_length=1)
    strategy_id: str = Field(min_length=1)


class PaperAccountOut(BaseModel):
    account_id: str
    provider: str
    label: str
    status: str
    created_at: datetime


class PaperDeploymentOut(BaseModel):
    deployment_id: str
    account_id: str
    strategy_id: str
    status: str
    created_at: datetime


class PaperDriftOut(BaseModel):
    deployment_id: str
    drift_score: float
    threshold: float
    status: str
