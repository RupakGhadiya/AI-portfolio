"""Application configuration, loaded from environment / .env via pydantic-settings.

Field names map to UPPER_CASE env vars (case-insensitive), so `shared_secret`
reads `SHARED_SECRET`, `openai_api_key` reads `OPENAI_API_KEY`, etc.
"""

from __future__ import annotations

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # --- Service-to-service auth ---
    # Must match AI_SERVICE_SHARED_SECRET on the Next.js side.
    shared_secret: str = "dev-secret-change-me"

    # --- LLM provider ---
    # "openai" (default) or "anthropic". If the selected provider's API key is
    # unset, the service runs in "dev mode" and returns placeholder replies so
    # the full stack works without a key.
    llm_provider: str = "openai"
    llm_max_tokens: int = 1024

    # OpenAI
    openai_api_key: str | None = None
    openai_model: str = "gpt-4o-mini"
    # Optional override for Azure OpenAI or OpenAI-compatible gateways.
    openai_base_url: str | None = None
    # Embedding model used for RAG ingestion + retrieval (OpenAI).
    openai_embedding_model: str = "text-embedding-3-small"

    # Anthropic (optional alternative provider)
    anthropic_api_key: str | None = None
    anthropic_model: str = "claude-opus-4-8"

    # --- Vector store / RAG ---
    # Defaults to the local docker Qdrant (published on :6333). In docker-compose
    # the ai-service overrides this to http://qdrant:6333.
    qdrant_url: str | None = "http://localhost:6333"
    qdrant_api_key: str | None = None
    qdrant_collection: str = "rupak_knowledge"
    rag_top_k: int = 5

    # Reserved for later
    embedding_api_key: str | None = None
    github_token: str | None = None

    # --- HTTP ---
    # Comma-separated list of allowed CORS origins, or "*".
    allowed_origins: str = "*"


@lru_cache
def get_settings() -> Settings:
    return Settings()
