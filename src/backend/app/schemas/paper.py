from pydantic import BaseModel, Field


class PaperAccountCreate(BaseModel):
    provider: str = Field(min_length=1)
    label: str = Field(min_length=1)


class PaperDeploymentCreate(BaseModel):
    account_id: str = Field(min_length=1)
    strategy_id: str = Field(min_length=1)
