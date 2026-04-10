from pydantic import BaseModel, Field


class DatasetIngestionCreate(BaseModel):
    provider: str = Field(min_length=1)
    asset_class: str = Field(min_length=1)
