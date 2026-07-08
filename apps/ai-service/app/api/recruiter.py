from fastapi import APIRouter, Depends

from ..agent.prompts import RECRUITER_SYSTEM_PROMPT
from ..middleware.auth import verify_secret
from ..models.recruiter import JDEvaluation, JDRequest
from ..rag.retriever import get_retriever
from ..services.llm_client import get_llm_client

router = APIRouter(prefix="/ai", tags=["recruiter"])


@router.post("/evaluate-jd", response_model=JDEvaluation)
def evaluate_jd(req: JDRequest, _: None = Depends(verify_secret)) -> JDEvaluation:
    """Recruiter Mode: score how well Rupak fits a pasted job description.

    Retrieves the most relevant knowledge-base chunks for the JD, then asks the
    model for a structured evaluation grounded only in that context.
    """
    chunks = get_retriever().retrieve(req.jd_text, top_k=8)
    context = "\n\n---\n\n".join(c.get("text", "") for c in chunks)

    user_message = (
        f"JOB DESCRIPTION:\n{req.jd_text}\n\n"
        f"CONTEXT ABOUT RUPAK:\n{context or '(no context available)'}"
    )

    result = get_llm_client().generate_structured(
        system=RECRUITER_SYSTEM_PROMPT,
        user_message=user_message,
        schema=JDEvaluation,
    )

    if result is None:
        # Dev-mode / parse-failure fallback.
        return JDEvaluation(
            score=0,
            summary="RupakGPT's evaluator isn't configured yet (or couldn't parse a result).",
            strengths=[],
            gaps=["Set OPENAI_API_KEY in apps/ai-service/.env to enable evaluation."],
            recommendation="Configure the AI provider and try again.",
        )

    # Clamp score to a sane range.
    result.score = max(0, min(100, result.score))
    return result
