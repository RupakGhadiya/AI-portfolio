"""Shared-secret verification for service-to-service calls from the Next.js BFF."""

from __future__ import annotations

from fastapi import Header, HTTPException, status

from ..config import get_settings


def verify_secret(x_internal_secret: str | None = Header(default=None)) -> None:
    """FastAPI dependency: reject requests without the matching internal secret.

    If `SHARED_SECRET` is empty, auth is disabled (useful for quick local testing).
    """
    expected = get_settings().shared_secret
    if not expected:
        return
    if x_internal_secret != expected:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="invalid or missing internal secret",
        )
