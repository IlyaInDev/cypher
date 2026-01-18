from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    database_url: str = "postgresql://cypher:secret@localhost:5432/cypher_db"
    secret_key: str = "f8a3k9d2m5x7p1q4w6e9r2t5y8u1i4o7"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24  # 24 hours
    
    admin_username: str = "admin"
    admin_default_questions: list[str] = [
        "Как вас зовут?",
        "Год рождения?",
        "Любимый цвет?"
    ]
    admin_default_answer: str = "admin"
    
    storage_path: str = "/app/storage"
    
    class Config:
        env_file = ".env"
        extra = "ignore"


@lru_cache
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()
