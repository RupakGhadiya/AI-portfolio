from __future__ import annotations

from pydantic import BaseModel, Field


# --- Cover letter ---
class CoverLetterRequest(BaseModel):
    jd_text: str = Field(min_length=1, max_length=8000)


class CoverLetterResponse(BaseModel):
    letter: str


# --- Resume ---
class ResumeRequest(BaseModel):
    focus: str = Field(default="", max_length=200)


class ResumeExperience(BaseModel):
    role: str
    company: str
    period: str
    highlights: list[str] = Field(description="Concrete, resume-style bullet points.")


class ResumeProject(BaseModel):
    name: str
    description: str


class ResumeData(BaseModel):
    name: str
    headline: str = Field(description="Short professional headline tailored to the focus.")
    summary: str = Field(description="2-3 sentence professional summary.")
    skills: list[str]
    experience: list[ResumeExperience]
    projects: list[ResumeProject]
