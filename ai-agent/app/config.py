from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_env: str = "local"
    internal_api_token: str = "cogravity-dev-internal-token"
    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.5-flash-lite"
    media_storage_path: str = "../storage-media"


@lru_cache
def get_settings() -> Settings:
    return Settings()
