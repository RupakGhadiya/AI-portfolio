from __future__ import annotations

from pydantic import BaseModel, Field


class JDRequest(BaseModel):
    jd_text: str = Field(min_length=1, max_length=8000)


class JDEvaluation(BaseModel):
    """Structured recruiter-fit evaluation. Field descriptions are sent to the
    model as part of the schema, so keep them instructive."""

    score: int = Field(description="Overall fit score from 0 to 100.")
    summary: str = Field(description="1-2 sentence overall read of Rupak's fit.")
    strengths: list[str] = Field(
        description="Concrete ways Rupak matches the JD, each grounded in the context."
    )
    gaps: list[str] = Field(
        description="JD requirements NOT evidenced in the context about Rupak."
    )
    recommendation: str = Field(
        description="A short, actionable verdict for the recruiter."
    )
