from fastapi import APIRouter, Depends

from ..agent.prompts import COVER_LETTER_SYSTEM_PROMPT, RESUME_SYSTEM_PROMPT
from ..middleware.auth import verify_secret
from ..models.generate import (
    CoverLetterRequest,
    CoverLetterResponse,
    ResumeData,
    ResumeRequest,
)
from ..rag.retriever import get_retriever
from ..services.llm_client import get_llm_client

router = APIRouter(prefix="/ai", tags=["generate"])


@router.post("/generate-cover-letter", response_model=CoverLetterResponse)
def generate_cover_letter(
    req: CoverLetterRequest, _: None = Depends(verify_secret)
) -> CoverLetterResponse:
    """Generate a tailored cover letter (as Rupak) for a pasted JD, grounded in context."""
    chunks = get_retriever().retrieve(req.jd_text, top_k=8)
    context = "\n\n---\n\n".join(c.get("text", "") for c in chunks)

    user_message = (
        f"JOB DESCRIPTION:\n{req.jd_text}\n\n"
        f"CONTEXT ABOUT RUPAK:\n{context or '(no context available)'}"
    )
    letter = get_llm_client().generate(
        system=COVER_LETTER_SYSTEM_PROMPT, user_message=user_message
    )
    return CoverLetterResponse(letter=letter)


@router.post("/generate-resume", response_model=ResumeData)
def generate_resume(req: ResumeRequest, _: None = Depends(verify_secret)) -> ResumeData:
    """Generate a role-focused resume as structured data, grounded in context."""
    query = req.focus or "summary skills experience projects"
    chunks = get_retriever().retrieve(query, top_k=10)
    context = "\n\n---\n\n".join(c.get("text", "") for c in chunks)

    user_message = (
        f"TARGET ROLE / FOCUS: {req.focus or 'general software engineering'}\n\n"
        f"CONTEXT ABOUT RUPAK:\n{context or '(no context available)'}"
    )
    result = get_llm_client().generate_structured(
        system=RESUME_SYSTEM_PROMPT,
        user_message=user_message,
        schema=ResumeData,
        max_tokens=2000,
    )

    if result is None:
        return ResumeData(
            name="Rupak Ghadiya",
            headline="(dev mode) resume generator isn't configured",
            summary="Set OPENAI_API_KEY in apps/ai-service/.env to enable resume generation.",
            skills=[],
            experience=[],
            projects=[],
        )
    return result
