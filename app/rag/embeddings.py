import logging
from typing import List, Optional

from app.core.config import EMBEDDING_DEVICE, EMBEDDING_MODEL

logger = logging.getLogger(__name__)


class EmbeddingError(Exception):
    """Raised when embedding generation fails."""


class EmbeddingService:
    """Lazy-loading local Sentence Transformers embedding service (CPU by default)."""

    def __init__(
        self,
        model_name: str = EMBEDDING_MODEL,
        device: str = EMBEDDING_DEVICE,
    ):
        self.model_name = model_name
        self.device = device
        self._model = None

    def _load_model(self):
        if self._model is not None:
            return self._model

        try:
            from sentence_transformers import SentenceTransformer
        except ImportError as exc:
            raise EmbeddingError(
                "Embedding generation requires 'sentence-transformers'. "
                "Install it with: pip install sentence-transformers"
            ) from exc

        try:
            logger.info("Loading embedding model %s on %s", self.model_name, self.device)
            self._model = SentenceTransformer(self.model_name, device=self.device)
            return self._model
        except Exception as exc:
            raise EmbeddingError(f"Failed to load embedding model '{self.model_name}': {exc}") from exc

    def embed_texts(self, texts: List[str]) -> List[List[float]]:
        """Generate normalized embeddings for a batch of texts."""
        if not texts:
            return []

        cleaned = [t.strip() for t in texts]
        if any(not t for t in cleaned):
            raise EmbeddingError("Cannot embed empty text inputs.")

        model = self._load_model()
        try:
            vectors = model.encode(cleaned, normalize_embeddings=True, show_progress_bar=False)
            return [vec.tolist() for vec in vectors]
        except Exception as exc:
            raise EmbeddingError(f"Failed to generate embeddings: {exc}") from exc

    def embed_query(self, query: str) -> List[float]:
        """Generate an embedding for a single query string."""
        if not query or not query.strip():
            raise EmbeddingError("Query text cannot be empty.")
        return self.embed_texts([query])[0]


_embedding_service: Optional[EmbeddingService] = None


def get_embedding_service() -> EmbeddingService:
    """Return the singleton EmbeddingService instance."""
    global _embedding_service
    if _embedding_service is None:
        _embedding_service = EmbeddingService()
    return _embedding_service
