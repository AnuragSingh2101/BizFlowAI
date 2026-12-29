from typing import Any, Dict, List, Optional

from app.core.config import RAG_MAX_DISTANCE, RAG_TOP_K
from app.rag.embeddings import EmbeddingService, get_embedding_service
from app.rag.vector_store import ChromaVectorStore, get_vector_store


class Retriever:
    """Semantic retriever combining local embeddings with ChromaDB."""

    def __init__(
        self,
        embedding_service: Optional[EmbeddingService] = None,
        vector_store: Optional[ChromaVectorStore] = None,
        top_k: int = RAG_TOP_K,
        max_distance: float = RAG_MAX_DISTANCE,
    ):
        self.embedding_service = embedding_service or get_embedding_service()
        self.vector_store = vector_store or get_vector_store()
        self.top_k = top_k
        self.max_distance = max_distance

    def retrieve(
        self,
        question: str,
        top_k: Optional[int] = None,
        max_distance: Optional[float] = None,
        document_id: Optional[int] = None,
    ) -> List[Dict[str, Any]]:
        """Retrieve relevant document chunks for a question.

        Uses cosine distance (lower = more similar). Filters out chunks above max_distance.
        """
        if not question or not question.strip():
            raise ValueError("Question cannot be empty.")

        k = top_k if top_k is not None else self.top_k
        threshold = max_distance if max_distance is not None else self.max_distance

        query_embedding = self.embedding_service.embed_query(question.strip())
        hits = self.vector_store.query(
            query_embedding=query_embedding,
            top_k=k,
            document_id=document_id,
        )

        return [hit for hit in hits if hit.get("distance", 1.0) <= threshold]
