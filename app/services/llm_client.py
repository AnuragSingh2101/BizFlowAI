import json
import logging
import time
from abc import ABC, abstractmethod
from typing import Any, Dict, Optional

from app.core.config import (
    LLM_PROVIDER,
    GEMINI_API_KEY,
    GEMINI_MODEL,
    LLM_TIMEOUT,
)

logger = logging.getLogger(__name__)


class LLMProviderError(Exception):
    """Base exception for LLM provider errors."""


class ProviderUnavailableError(LLMProviderError):
    """Raised when a provider is unavailable or misconfigured."""


class ProviderRateLimitError(LLMProviderError):
    """Raised when a provider rate limit is hit."""


class LLMClient(ABC):
    """Common interface for LLM providers."""

    def __init__(self, timeout: int = LLM_TIMEOUT):
        self.timeout = timeout
        self.name = self.__class__.__name__

    @abstractmethod
    def generate(self, system_prompt: str, user_prompt: str, schema: type) -> Dict[str, Any]:
        """Generate a structured JSON response from the LLM."""
        pass

    @abstractmethod
    def is_available(self) -> bool:
        """Check if the provider is available."""
        pass


class GeminiClient(LLMClient):
    """Google Gemini API implementation using the official google-genai Python SDK."""

    def __init__(self, api_key: str = "", model: str = "", timeout: int = LLM_TIMEOUT):
        super().__init__(timeout=timeout)
        if not api_key:
            raise ValueError("Gemini API key is required. Set GEMINI_API_KEY in .env.")
        self.api_key = api_key
        self.model = model or GEMINI_MODEL

    def generate(self, system_prompt: str, user_prompt: str, schema: type) -> Dict[str, Any]:
        """Generate a structured JSON response from Gemini."""
        from pydantic import BaseModel

        if not issubclass(schema, BaseModel):
            raise TypeError("schema must be a Pydantic BaseModel subclass")

        start_time = time.time()

        try:
            from google import genai
            from google.genai import types

            client = genai.Client(
                api_key=self.api_key,
                http_options=types.HttpOptions(timeout=self.timeout * 1000),
            )

            response = client.models.generate_content(
                model=self.model,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                ),
                contents=user_prompt,
            )

            content = response.text

            if not content:
                raise LLMProviderError("Empty response from Gemini")

            try:
                data = json.loads(content)
            except json.JSONDecodeError:
                start_idx = content.find("{")
                end_idx = content.rfind("}") + 1
                if start_idx >= 0 and end_idx > start_idx:
                    try:
                        data = json.loads(content[start_idx:end_idx])
                    except json.JSONDecodeError as exc:
                        raise LLMProviderError("Invalid JSON from Gemini") from exc
                else:
                    raise LLMProviderError("Invalid JSON from Gemini")

            validated = schema.model_validate(data)
            return validated.model_dump()

        except LLMProviderError:
            raise
        except TimeoutError as error:
            raise LLMProviderError(
                f"Gemini request timed out after {self.timeout}s"
            ) from error
        except Exception as error:
            error_msg = str(error)
            lower_msg = error_msg.lower()
            if "429" in error_msg or "resource_exhausted" in lower_msg or "quota" in lower_msg:
                raise ProviderRateLimitError(f"Gemini rate limit exceeded: {error_msg}") from error
            if "401" in error_msg or "403" in error_msg or "unauthenticated" in lower_msg or "api_key_invalid" in lower_msg:
                raise LLMProviderError(f"Gemini authentication error: {error_msg}") from error
            if "404" in error_msg or "not_found" in lower_msg:
                raise LLMProviderError(
                    f"Gemini model '{self.model}' not found or unavailable: {error_msg}"
                ) from error
            if "timeout" in lower_msg or "timed out" in lower_msg:
                raise LLMProviderError(
                    f"Gemini request timed out after {self.timeout}s: {error_msg}"
                ) from error
            raise LLMProviderError(f"Gemini error: {error_msg}") from error

        finally:
            duration = time.time() - start_time
            logger.info(
                "%s generate duration: %.2fs (model=%s)",
                self.name,
                duration,
                self.model,
            )

    def is_available(self) -> bool:
        """Check if Gemini is configured with an API key and model."""
        return bool(self.api_key and self.model)


class LLMRouter:
    """Gemini-only LLM router (no Groq or Ollama fallback)."""

    def __init__(self, config_provider: str = LLM_PROVIDER, config_timeout: int = LLM_TIMEOUT):
        self.config_provider = (config_provider or "gemini").lower()
        self.config_timeout = config_timeout
        self.providers: list[LLMClient] = []
        self._initialize_providers()

    def _initialize_providers(self):
        """Initialize Gemini as the sole active provider."""
        if self.config_provider != "gemini":
            logger.warning(
                "LLM_PROVIDER='%s' is not supported. Only 'gemini' is active.",
                self.config_provider,
            )
            return

        if GEMINI_API_KEY:
            try:
                gemini = GeminiClient(
                    api_key=GEMINI_API_KEY,
                    model=GEMINI_MODEL,
                    timeout=self.config_timeout,
                )
                self.providers.append(gemini)
            except Exception as e:
                logger.warning("Failed to initialize Gemini: %s", e)

    def generate(self, system_prompt: str, user_prompt: str, schema: type) -> Dict[str, Any]:
        """Generate a response using Gemini only."""
        if self.config_provider != "gemini":
            raise ProviderUnavailableError(
                f"Unsupported LLM_PROVIDER '{self.config_provider}'. Set LLM_PROVIDER=gemini in .env."
            )

        if not self.providers:
            raise ProviderUnavailableError(
                "Gemini is not configured. Set GEMINI_API_KEY and GEMINI_MODEL in .env."
            )

        provider = self.providers[0]
        if not provider.is_available():
            raise ProviderUnavailableError(
                "Gemini is unavailable. Verify GEMINI_API_KEY and GEMINI_MODEL in .env."
            )

        return provider.generate(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            schema=schema,
        )

    def is_any_available(self) -> bool:
        """Check if Gemini is available."""
        return any(p.is_available() for p in self.providers)


_router: Optional[LLMRouter] = None


def get_router() -> LLMRouter:
    """Get or create the LLM router singleton."""
    global _router
    if _router is None:
        _router = LLMRouter(
            config_provider=LLM_PROVIDER,
            config_timeout=LLM_TIMEOUT,
        )
    return _router


def generate_llm_response(
    system_prompt: str,
    user_prompt: str,
    schema: type,
) -> Dict[str, Any]:
    """Convenience function to generate an LLM response."""
    return get_router().generate(system_prompt, user_prompt, schema)
