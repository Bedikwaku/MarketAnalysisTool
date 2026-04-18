from fastapi import APIRouter

from app.api.v1.datasets import router as datasets_router
from app.api.v1.health import router as health_router
from app.api.v1.market_series import router as market_series_router
from app.api.v1.paper import router as paper_router
from app.api.v1.projects import router as projects_router
from app.api.v1.runs import router as runs_router
from app.api.v1.strategies import router as strategies_router
from app.api.v1.validation import router as validation_router

api_v1_router = APIRouter()
api_v1_router.include_router(health_router)
api_v1_router.include_router(projects_router)
api_v1_router.include_router(strategies_router)
api_v1_router.include_router(runs_router)
api_v1_router.include_router(datasets_router)
api_v1_router.include_router(validation_router)
api_v1_router.include_router(paper_router)
api_v1_router.include_router(market_series_router)
