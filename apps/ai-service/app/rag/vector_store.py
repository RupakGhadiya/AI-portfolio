"""Qdrant vector store wrapper."""

from __future__ import annotations

from ..config import Settings


class VectorStore:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._collection = settings.qdrant_collection
        self._client = None
        if settings.qdrant_url:
            from qdrant_client import QdrantClient

            self._client = QdrantClient(
                url=settings.qdrant_url,
                api_key=settings.qdrant_api_key or None,
            )

    @property
    def enabled(self) -> bool:
        return self._client is not None

    @property
    def collection(self) -> str:
        return self._collection

    def recreate_collection(self, dim: int) -> None:
        """Drop and recreate the collection (used by the ingestion script)."""
        from qdrant_client import models

        if self._client.collection_exists(self._collection):
            self._client.delete_collection(self._collection)
        self._client.create_collection(
            collection_name=self._collection,
            vectors_config=models.VectorParams(size=dim, distance=models.Distance.COSINE),
        )

    def upsert(
        self,
        ids: list[str],
        vectors: list[list[float]],
        payloads: list[dict],
    ) -> None:
        from qdrant_client import models

        points = [
            models.PointStruct(id=i, vector=v, payload=p)
            for i, v, p in zip(ids, vectors, payloads)
        ]
        self._client.upsert(collection_name=self._collection, points=points)

    def search(self, vector: list[float], top_k: int) -> list[dict]:
        """Return payloads (+ score) for the nearest chunks. Empty list on any error."""
        if self._client is None:
            return []
        try:
            result = self._client.query_points(
                collection_name=self._collection,
                query=vector,
                limit=top_k,
                with_payload=True,
            )
        except Exception:
            return []
        return [
            {**(point.payload or {}), "score": point.score}
            for point in result.points
        ]
