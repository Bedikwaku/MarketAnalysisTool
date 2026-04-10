from pydantic import BaseModel, Field


class WalkForwardRequest(BaseModel):
    strategy_id: str = Field(min_length=1)
    windows: int = Field(ge=1)


class LeakageCheckRequest(BaseModel):
    strategy_id: str = Field(min_length=1)
