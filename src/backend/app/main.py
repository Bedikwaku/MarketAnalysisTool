from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError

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
from app.middleware.request_id import RequestIdMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException


def create_app() -> FastAPI:
	settings = get_settings()
	configure_logging(settings.log_level)

	application = FastAPI(title=settings.app_name, version=settings.app_version)
	application.add_middleware(RequestIdMiddleware)

	application.add_exception_handler(ApiError, api_error_handler)
	application.add_exception_handler(RequestValidationError, validation_exception_handler)
	application.add_exception_handler(StarletteHTTPException, http_exception_handler)
	application.add_exception_handler(Exception, unhandled_exception_handler)

	application.include_router(api_v1_router, prefix=settings.api_v1_prefix)

	@application.on_event("startup")
	def on_startup() -> None:
		Base.metadata.create_all(bind=engine)

	return application


app = create_app()
