import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    app_name: str = "MarketAnalysisTool Backend"
    app_version: str = "0.1.0"
    api_v1_prefix: str = "/api/v1"
    database_url: str = "sqlite:///./market_analysis.db"
    log_level: str = "INFO"
    cors_allow_origins: str = (
        "http://localhost:5173,"
        "http://127.0.0.1:5173,"
        "http://localhost:4173,"
        "http://127.0.0.1:4173"
    )
    cors_allow_origin_regex: str = r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$"


_cached_settings: Settings | None = None


def get_settings() -> Settings:
    global _cached_settings
    if _cached_settings is None:
        _cached_settings = Settings(
            app_name=os.getenv("APP_NAME", Settings.app_name),
            app_version=os.getenv("APP_VERSION", Settings.app_version),
            api_v1_prefix=os.getenv("API_V1_PREFIX", Settings.api_v1_prefix),
            database_url=os.getenv("DATABASE_URL", Settings.database_url),
            log_level=os.getenv("LOG_LEVEL", Settings.log_level),
            cors_allow_origins=os.getenv("CORS_ALLOW_ORIGINS", Settings.cors_allow_origins),
            cors_allow_origin_regex=os.getenv(
                "CORS_ALLOW_ORIGIN_REGEX", Settings.cors_allow_origin_regex
            ),
        )
    return _cached_settings
