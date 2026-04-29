from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_v1_router
from app.core.config import get_settings
from app.core.logging import configure_logging
from app.db.base import Base
from app.db import models_registry as _models_registry  # noqa: F401
from app.db.session import engine
from app.errors.http_handlers import (
	ApiError,
	api_error_handler,
	http_exception_handler,
	unhandled_exception_handler,
	validation_exception_handler,
)
from app.middleware.access_log import AccessLogMiddleware
from app.middleware.request_id import RequestIdMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException


def _parse_csv(value: str) -> list[str]:
	return [item.strip() for item in value.split(",") if item.strip()]


def create_app() -> FastAPI:
	settings = get_settings()
	configure_logging(settings.log_level)

	application = FastAPI(title=settings.app_name, version=settings.app_version)
	application.add_middleware(
		CORSMiddleware,
		allow_origins=_parse_csv(settings.cors_allow_origins),
		allow_origin_regex=settings.cors_allow_origin_regex,
		allow_credentials=True,
		allow_methods=["*"],
		allow_headers=["*"],
	)
	application.add_middleware(RequestIdMiddleware)
	application.add_middleware(AccessLogMiddleware)

	application.add_exception_handler(ApiError, api_error_handler)
	application.add_exception_handler(RequestValidationError, validation_exception_handler)
	application.add_exception_handler(StarletteHTTPException, http_exception_handler)
	application.add_exception_handler(Exception, unhandled_exception_handler)

	application.include_router(api_v1_router, prefix=settings.api_v1_prefix)

	# Health check endpoint for frontend and deployment probes
	@application.get("/health", tags=["health"], include_in_schema=False)
	async def health_check() -> dict[str, str]:
		"""
		Health check endpoint.
		
		Returns 200 OK with status indicator.
		No authentication required.
		Used by frontend to verify backend availability.
		"""
		return {"status": "ok"}

	@application.on_event("startup")
	def on_startup() -> None:
		Base.metadata.create_all(bind=engine)

	return application


app = create_app()
