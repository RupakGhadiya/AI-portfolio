import json
from collections.abc import Iterator

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse

from ..agent.prompts import RUPAKGPT_SYSTEM_PROMPT
from ..middleware.auth import verify_secret
from ..models.chat import ChatRequest, ChatResponse, ChatSource
from ..rag.retriever import get_retriever
from ..services.llm_client import get_llm_client

router = APIRouter(prefix="/ai", tags=["chat"])


def _dedupe_sources(chunks: list[dict]) -> list[ChatSource]:
    seen: set[str] = set()
    sources: list[ChatSource] = []
    for chunk in chunks:
        title = chunk.get("title") or chunk.get("source") or "source"
        if title in seen:
            continue
        seen.add(title)
        sources.append(
            ChatSource(
                type=chunk.get("type", "general"),
                title=title,
                snippet=(chunk.get("text") or "")[:180],
            )
        )
    return sources


def _sse(payload: dict) -> str:
    return f"data: {json.dumps(payload)}\n\n"


@router.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest, _: None = Depends(verify_secret)) -> ChatResponse:
    """Grounded chat (non-streaming). Retrieve relevant chunks, then answer from them.

    If retrieval returns nothing (RAG not configured / not ingested), `context` is
    empty and the guardrail prompt makes the model decline rather than fabricate.
    """
    chunks = get_retriever().retrieve(req.message)
    context = "\n\n---\n\n".join(c.get("text", "") for c in chunks)

    reply = get_llm_client().generate(
        system=RUPAKGPT_SYSTEM_PROMPT,
        user_message=req.message,
        context=context,
    )
    return ChatResponse(
        reply=reply,
        sources=_dedupe_sources(chunks),
        session_id=req.session_id,
    )


@router.post("/chat/stream")
def chat_stream(req: ChatRequest, _: None = Depends(verify_secret)) -> StreamingResponse:
    """Streaming (SSE) variant of /ai/chat.

    Frame protocol (one JSON object per SSE `data:` frame):
      {"type": "sources", "sources": [...]}   — emitted once, up front
      {"type": "delta",   "text": "..."}      — repeated, as tokens arrive
      {"type": "done",    "session_id": ...}  — emitted once, at the end
    """
    chunks = get_retriever().retrieve(req.message)
    context = "\n\n---\n\n".join(c.get("text", "") for c in chunks)
    sources = _dedupe_sources(chunks)

    def event_stream() -> Iterator[str]:
        yield _sse({"type": "sources", "sources": [s.model_dump() for s in sources]})
        for delta in get_llm_client().generate_stream(
            system=RUPAKGPT_SYSTEM_PROMPT,
            user_message=req.message,
            context=context,
        ):
            yield _sse({"type": "delta", "text": delta})
        yield _sse({"type": "done", "session_id": req.session_id})

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
