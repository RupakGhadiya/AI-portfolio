"""LLM client wrapper with a small provider abstraction.

Supports OpenAI (default) and Anthropic. If the selected provider's API key is
unset, the client runs in "dev mode" and returns a placeholder reply so the whole
stack works locally without a key. Streaming and RAG context are layered on later.
"""

from __future__ import annotations

import json
from collections.abc import Iterator
from functools import lru_cache
from typing import TypeVar

from pydantic import BaseModel

from ..config import Settings, get_settings

T = TypeVar("T", bound=BaseModel)

# Which env var holds the key for each provider (used in the dev-mode hint).
_KEY_ENV = {"openai": "OPENAI_API_KEY", "anthropic": "ANTHROPIC_API_KEY"}


class LLMClient:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._provider = settings.llm_provider.lower()
        self._client = None
        self._model: str | None = None

        if self._provider == "openai" and settings.openai_api_key:
            # Imported lazily so the service starts even without the SDK installed.
            from openai import OpenAI

            kwargs: dict = {"api_key": settings.openai_api_key}
            if settings.openai_base_url:
                kwargs["base_url"] = settings.openai_base_url
            self._client = OpenAI(**kwargs)
            self._model = settings.openai_model

        elif self._provider == "anthropic" and settings.anthropic_api_key:
            from anthropic import Anthropic

            self._client = Anthropic(api_key=settings.anthropic_api_key)
            self._model = settings.anthropic_model

    @property
    def provider(self) -> str:
        return self._provider

    @property
    def enabled(self) -> bool:
        return self._client is not None

    def generate(self, system: str, user_message: str, context: str = "") -> str:
        """Non-streaming single-turn generation."""
        if self._client is None:
            key_env = _KEY_ENV.get(self._provider, "the provider API key")
            return (
                "(dev mode) RupakGPT's language model isn't configured yet. "
                f"Set {key_env} in apps/ai-service/.env (provider={self._provider}) "
                f'to enable real answers. You asked: "{user_message}"'
            )

        content = user_message
        if context:
            content = f"Context:\n{context}\n\nQuestion: {user_message}"

        if self._provider == "openai":
            response = self._client.chat.completions.create(
                model=self._model,
                max_tokens=self._settings.llm_max_tokens,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user", "content": content},
                ],
            )
            return response.choices[0].message.content or ""

        # Anthropic
        response = self._client.messages.create(
            model=self._model,
            max_tokens=self._settings.llm_max_tokens,
            system=system,
            messages=[{"role": "user", "content": content}],
        )
        return "".join(
            block.text for block in response.content if block.type == "text"
        )

    def generate_stream(
        self, system: str, user_message: str, context: str = ""
    ) -> Iterator[str]:
        """Yield text deltas as they're generated (for SSE streaming)."""
        if self._client is None:
            key_env = _KEY_ENV.get(self._provider, "the provider API key")
            yield (
                "(dev mode) RupakGPT's language model isn't configured yet. "
                f"Set {key_env} in apps/ai-service/.env (provider={self._provider}) "
                f'to enable real answers. You asked: "{user_message}"'
            )
            return

        content = user_message
        if context:
            content = f"Context:\n{context}\n\nQuestion: {user_message}"

        if self._provider == "openai":
            stream = self._client.chat.completions.create(
                model=self._model,
                max_tokens=self._settings.llm_max_tokens,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user", "content": content},
                ],
                stream=True,
            )
            for chunk in stream:
                if not chunk.choices:
                    continue
                delta = chunk.choices[0].delta.content
                if delta:
                    yield delta
            return

        # Anthropic
        with self._client.messages.stream(
            model=self._model,
            max_tokens=self._settings.llm_max_tokens,
            system=system,
            messages=[{"role": "user", "content": content}],
        ) as stream:
            yield from stream.text_stream

    def generate_structured(
        self, system: str, user_message: str, schema: type[T], max_tokens: int = 1500
    ) -> T | None:
        """Return an instance of `schema` parsed from the model, or None on failure
        / when no provider is configured (caller supplies a dev fallback)."""
        if self._client is None:
            return None

        if self._provider == "openai":
            completion = self._client.beta.chat.completions.parse(
                model=self._model,
                max_tokens=max_tokens,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user", "content": user_message},
                ],
                response_format=schema,
            )
            return completion.choices[0].message.parsed

        # Anthropic: prompt for JSON, then validate.
        response = self._client.messages.create(
            model=self._model,
            max_tokens=max_tokens,
            system=system + "\n\nRespond ONLY with valid JSON matching the schema.",
            messages=[{"role": "user", "content": user_message}],
        )
        text = "".join(b.text for b in response.content if b.type == "text").strip()
        if text.startswith("```"):
            text = text.strip("`")
            text = text[4:] if text.lower().startswith("json") else text
        try:
            return schema.model_validate(json.loads(text))
        except Exception:
            return None


@lru_cache
def get_llm_client() -> LLMClient:
    return LLMClient(get_settings())
