import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "Enterprise AI HR Copilot Platform"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Security & Authentication
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-enterprise-jwt-key-2026-secure-32byte-min")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480 # 8 hours
    
    # Entra ID (Azure AD) SSO Settings
    ENTRA_CLIENT_ID: Optional[str] = os.getenv("ENTRA_CLIENT_ID", "mock-entra-client-id")
    ENTRA_TENANT_ID: Optional[str] = os.getenv("ENTRA_TENANT_ID", "mock-entra-tenant-id")
    
    # Database Settings
    POSTGRES_USER: str = os.getenv("POSTGRES_USER", "postgres")
    POSTGRES_PASSWORD: str = os.getenv("POSTGRES_PASSWORD", "postgres")
    POSTGRES_SERVER: str = os.getenv("POSTGRES_SERVER", "localhost")
    POSTGRES_PORT: str = os.getenv("POSTGRES_PORT", "5432")
    POSTGRES_DB: str = os.getenv("POSTGRES_DB", "hr_copilot_db")
    DATABASE_URL: Optional[str] = None

    # LLM & RAG Provider Settings
    LLM_PROVIDER: str = os.getenv("LLM_PROVIDER", "openai") # openai, azure, gemini, mock
    OPENAI_API_KEY: Optional[str] = os.getenv("OPENAI_API_KEY", "")
    AZURE_OPENAI_API_KEY: Optional[str] = os.getenv("AZURE_OPENAI_API_KEY", "")
    AZURE_OPENAI_ENDPOINT: Optional[str] = os.getenv("AZURE_OPENAI_ENDPOINT", "")
    GEMINI_API_KEY: Optional[str] = os.getenv("GEMINI_API_KEY", "")
    
    # Rate Limiting & CORS
    RATE_LIMIT_PER_MINUTE: int = 120
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:5173", "https://*.microsoft.com"]

    model_config = SettingsConfigDict(case_sensitive=True)

    def get_database_url(self) -> str:
        if self.DATABASE_URL:
            return self.DATABASE_URL
        return f"postgresql+asyncpg://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

settings = Settings()
