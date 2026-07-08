"""OpenAI embeddings wrapper for RAG ingestion + retrieval."""

from __future__ import annotations

from ..config import Settings

# Output dimensionality per OpenAI embedding model.
_MODEL_DIMS = {
    "text-embedding-3-small": 1536,
    "text-embedding-3-large": 3072,
    "text-embedding-ada-002": 1536,
}


class Embeddings:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._model = settings.openai_embedding_model
        self._client = None
        if settings.openai_api_key:
            from openai import OpenAI

            kwargs: dict = {"api_key": settings.openai_api_key}
            if settings.openai_base_url:
                kwargs["base_url"] = settings.openai_base_url
            self._client = OpenAI(**kwargs)

    @property
    def enabled(self) -> bool:
        return self._client is not None

    @property
    def dim(self) -> int:
        return _MODEL_DIMS.get(self._model, 1536)

    def embed(self, texts: list[str]) -> list[list[float]]:
        """Embed a batch of texts. Raises if the client isn't configured."""
        if self._client is None:
            raise RuntimeError("OpenAI API key not configured; cannot embed.")
        response = self._client.embeddings.create(model=self._model, input=texts)
        return [item.embedding for item in response.data]

    def embed_one(self, text: str) -> list[float]:
        return self.embed([text])[0]
