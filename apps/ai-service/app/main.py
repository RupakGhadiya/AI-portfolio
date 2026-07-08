"""FastAPI entrypoint for the RupakGPT AI microservice."""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api import chat, generate, health, recruiter
from .config import get_settings


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title="RupakGPT AI Service", version="0.1.0")

    origins = (
        ["*"]
        if settings.allowed_origins.strip() == "*"
        else [o.strip() for o in settings.allowed_origins.split(",") if o.strip()]
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router)
    app.include_router(chat.router)
    app.include_router(recruiter.router)
    app.include_router(generate.router)
    return app


app = create_app()
