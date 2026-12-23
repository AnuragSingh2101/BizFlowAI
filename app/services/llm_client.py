import json
import logging
import time
import os
from abc import ABC, abstractmethod
from typing import Any, Dict, Optional

from app.core.config import (
    APP_NAME,
    LLM_PROVIDER,
    GEMINI_API_KEY,
    GEMINI_MODEL,
    OLLAMA_BASE_URL,
    OLLAMA_MODEL,
    LLM_TIMEOUT,
)

logger = logging.getLogger(__name__)


class LLMProviderError(Exception):
    """Base exception for LLM provider errors."""


class ProviderUnavailableError(LLMProviderError):
    """Raised when a provider is unavailable."""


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
    """Google Gemini API implementation using google-genai Python SDK."""

    def __init__(self, api_key: str = "", model: str = "", timeout: int = LLM_TIMEOUT):
        super().__init__(timeout=timeout)
        if not api_key:
            raise ValueError("Gemini API key is required")
        self.api_key = api_key
        self.model = model or GEMINI_MODEL

    def generate(self, system_prompt: str, user_prompt: str, schema: type) -> Dict[str, Any]:
        """Generate a structured JSON response from Gemini."""
        from pydantic import BaseModel

        if not issubclass(schema, BaseModel):
            raise TypeError("schema must be a Pydantic BaseModel subclass")

        start_time = time.time()

        try:
            # Import here to avoid hard dependency if not configured
            from google import genai

            client = genai.Client(api_key=self.api_key)

            response = client.models.generate_content(
                model=self.model,
                config={"system_instruction": system_prompt},
                contents=user_prompt,
            )

            content = response.text

            if not content:
                raise LLMProviderError("Empty response from Gemini")

            # Try to parse as JSON
            try:
                data = json.loads(content)
            except json.JSONDecodeError:
                # Fallback: try to extract JSON from the response
                start_idx = content.find("{")
                end_idx = content.rfind("}") + 1
                if start_idx >= 0 and end_idx > start_idx:
                    data = json.loads(content[start_idx:end_idx])
                else:
                    raise LLMProviderError("Invalid JSON from Gemini")

            # Validate with Pydantic
            validated = schema.model_validate(data)
            return validated.model_dump()

        except Exception as error:
            # Convert Gemini-specific errors
            error_msg = str(error)
            if "429" in error_msg or "resource_exhausted" in error_msg.lower():
                raise ProviderRateLimitError(f"Gemini rate limit exceeded: {error}") from error
            elif "401" in error_msg or "unauthenticated" in error_msg.lower() or "invalid" in error_msg.lower():
                raise LLMProviderError(f"Gemini authentication error: {error}") from error
            else:
                raise LLMProviderError(f"Gemini error: {error}") from error

        finally:
            duration = time.time() - start_time
            logger.info(
                "%s generate duration: %.2fs",
                self.name,
                duration,
            )

    def is_available(self) -> bool:
        """Check if Gemini is available by testing the API key."""
        try:
            # Basic check - just verify the API key is set
            return bool(self.api_key and self.model)
        except Exception:
            return False


class OllamaClient(LLMClient):
    """Ollama local implementation using its HTTP API."""

    def __init__(self, base_url: str = OLLAMA_BASE_URL, model: str = OLLAMA_MODEL, timeout: int = LLM_TIMEOUT):
        super().__init__(timeout=timeout)
        self.base_url = base_url.rstrip("/")
        self.model = model
        self.base_http_url = self.base_url.replace("http://", "").replace("https://", "")

    def generate(self, system_prompt: str, user_prompt: str, schema: type) -> Dict[str, Any]:
        """Generate a structured JSON response from Ollama."""
        from pydantic import BaseModel

        if not issubclass(schema, BaseModel):
            raise TypeError("schema must be a Pydantic BaseModel subclass")

        start_time = time.time()

        try:
            payload = {
                "model": self.model,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                "stream": False,
                "format": "json",
            }

            with httpx.Client(timeout=self.timeout) as client:
                response = client.post(
                    f"{self.base_url}/api/chat",
                    json=payload,
                )

            if response.status_code != 200:
                raise LLMProviderError(
                    f"Ollama HTTP {response.status_code}: {response.text}"
                )

            result = response.json()
            content = result.get("message", {}).get("content", "")

            if not content:
                raise LLMProviderError("Empty response from Ollama")

            # Try to parse as JSON
            try:
                data = json.loads(content)
            except json.JSONDecodeError:
                # Fallback: try to extract JSON from the response
                start_idx = content.find("{")
                end_idx = content.rfind("}") + 1
                if start_idx >= 0 and end_idx > start_idx:
                    data = json.loads(content[start_idx:end_idx])
                else:
                    raise LLMProviderError("Invalid JSON from Ollama")

            # Validate with Pydantic
            validated = schema.model_validate(data)
            return validated.model_dump()

        except httpx.ConnectError:
            raise LLMProviderError(
                f"Cannot connect to Ollama at {self.base_url}. Is Ollama running?"
            )
        except httpx.TimeoutException:
            raise LLMProviderError(
                f"Ollama request timed out after {self.timeout}s"
            )
        except Exception as error:
            raise LLMProviderError(f"Ollama error: {error}") from error

        finally:
            duration = time.time() - start_time
            logger.info(
                "%s generate duration: %.2fs",
                self.name,
                duration,
            )

    def is_available(self) -> bool:
        """Check if Ollama is available by probing the HTTP API."""
        try:
            with httpx.Client(timeout=5) as client:
                response = client.get(f"{self.base_url}/api/tags")
            if response.status_code == 200:
                models = response.json().get("models", [])
                model_names = [m.get("name", "") for m in models]
                return self.model in model_names
            return False
        except Exception:
            return False


class LLMRouter:
    """Router that selects and falls back between LLM providers."""

    def __init__(self, config_provider: str = LLM_PROVIDER, config_timeout: int = LLM_TIMEOUT):
        self.config_provider = config_provider
        self.config_timeout = config_timeout
        self.providers: list[LLMClient] = []
        self._initialize_providers()

    def _initialize_providers(self):
        """Initialize providers based on configuration."""
        # Always add Ollama as fallback (at the end)
        try:
            ollama = OllamaClient(
                base_url=OLLAMA_BASE_URL,
                model=OLLAMA_MODEL,
                timeout=self.config_timeout,
            )
            self.providers.append(ollama)
        except Exception as e:
            logger.warning("Failed to initialize Ollama: %s", e)

        # Add Gemini as primary if configured
        if self.config_provider == "gemini" or self.config_provider == "auto":
            gemini_api_key = GEMINI_API_KEY
            if gemini_api_key:
                try:
                    gemini = GeminiClient(
                        api_key=gemini_api_key,
                        model=GEMINI_MODEL,
                        timeout=self.config_timeout,
                    )
                    self.providers.insert(0, gemini)  # Gemini first
                except Exception as e:
                    logger.warning("Failed to initialize Gemini: %s", e)
            elif self.config_provider == "auto":
                # Gemini not configured but auto mode - try Ollama only
                logger.info("Gemini not configured in auto mode, using Ollama only")

        # Groq is NOT added (removed per requirements)

    def generate(self, system_prompt: str, user_prompt: str, schema: type) -> Dict[str, Any]:
        """Generate a response, trying providers in order with fallback."""
        last_error: Optional[Exception] = None

        for provider in self.providers:
            if not provider.is_available():
                logger.info("Provider %s unavailable, trying next...", provider.name)
                continue

            try:
                result = provider.generate(
                    system_prompt=system_prompt,
                    user_prompt=user_prompt,
                    schema=schema,
                )
                logger.info("Provider %s succeeded", provider.name)
                return result
            except (LLMProviderError, Exception) as error:
                last_error = error
                logger.info(
                    "Provider %s failed: %s",
                    provider.name,
                    str(error)[:200],
                )
                continue

        # All providers failed
        raise LLMProviderError(
            f"All LLM providers failed. Last error: {last_error}"
        )

    def is_any_available(self) -> bool:
        """Check if any provider is available."""
        return any(p.is_available() for p in self.providers)


# Singleton instance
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