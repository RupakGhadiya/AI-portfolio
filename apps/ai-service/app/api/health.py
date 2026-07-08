from fastapi import APIRouter

from ..rag.retriever import get_retriever
from ..services.llm_client import get_llm_client

router = APIRouter(tags=["health"])


@router.get("/health")
def health() -> dict:
    """Liveness probe. Reports the LLM provider and whether LLM/RAG are configured."""
    llm = get_llm_client()
    return {
        "status": "ok",
        "provider": llm.provider,
        "llm_enabled": llm.enabled,
        "rag_enabled": get_retriever().enabled,
    }
