import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    app_name: str = "MarketAnalysisTool Backend"
    app_version: str = "0.1.0"
    api_v1_prefix: str = "/api/v1"
    database_url: str = "sqlite:///./market_analysis.db"
    log_level: str = "INFO"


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
        )
    return _cached_settings
