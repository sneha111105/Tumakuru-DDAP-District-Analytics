import os
from functools import lru_cache


class Settings:
    app_name: str = "Tumakuru District Development Analytics Platform"
    app_version: str = "1.0.0"
    debug: bool = os.getenv("DEBUG", "false").lower() == "true"

    database_url: str = os.environ["DATABASE_URL"]
    secret_key: str = os.getenv("SESSION_SECRET", "tumakuru-dev-secret-change-in-prod")
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24  # 24 hours

    cors_origins: list[str] = ["*"]


@lru_cache
def get_settings() -> Settings:
    return Settings()
