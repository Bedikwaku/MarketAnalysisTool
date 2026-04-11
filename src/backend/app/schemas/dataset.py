from datetime import datetime

from pydantic import BaseModel, Field


class DatasetIngestionCreate(BaseModel):
    provider: str = Field(min_length=1)
    asset_class: str = Field(min_length=1)


class DatasetOut(BaseModel):
    dataset_id: str
    provider: str
    asset_class: str
    version_id: str
    created_at: datetime


class DatasetIngestionOut(BaseModel):
    ingestion_id: str
    dataset_id: str
    provider: str
    asset_class: str
    version_id: str
    status: str
    created_at: datetime
