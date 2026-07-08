"""Hybrid-ready retriever. For now: embed the query → vector search in Qdrant.

Degrades gracefully — if embeddings or the vector store aren't configured, or a
call fails, `retrieve` returns an empty list and the chat endpoint falls back to
the guardrail (no fabricated answers).
"""

from __future__ import annotations

from functools import lru_cache

from ..config import Settings, get_settings
from .embeddings import Embeddings
from .vector_store import VectorStore


class RetrievedChunk(dict):
    """A retrieved chunk payload: {text, type, title, source, score}."""


class Retriever:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self.embeddings = Embeddings(settings)
        self.store = VectorStore(settings)
        self._top_k = settings.rag_top_k

    @property
    def enabled(self) -> bool:
        return self.embeddings.enabled and self.store.enabled

    def retrieve(self, query: str, top_k: int | None = None) -> list[RetrievedChunk]:
        if not self.enabled:
            return []
        try:
            vector = self.embeddings.embed_one(query)
        except Exception:
            return []
        hits = self.store.search(vector, top_k or self._top_k)
        return [RetrievedChunk(h) for h in hits]


@lru_cache
def get_retriever() -> Retriever:
    return Retriever(get_settings())
