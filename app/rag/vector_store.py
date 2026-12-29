import logging
from pathlib import Path
from typing import Any, Dict, List, Optional

from app.core.config import CHROMA_PERSIST_DIR, EMBEDDING_MODEL
from app.rag.chunker import TextChunk

logger = logging.getLogger(__name__)


class VectorStoreError(Exception):
    """Raised when vector storage operations fail."""


class ChromaVectorStore:
    """Persistent ChromaDB vector store with cosine distance."""

    COLLECTION_NAME = "bizflow_knowledge"

    def __init__(
        self,
        persist_dir: str = CHROMA_PERSIST_DIR,
        embedding_model: str = EMBEDDING_MODEL,
    ):
        self.persist_dir = str(persist_dir)
        self.embedding_model = embedding_model
        self._client = None
        self._collection = None

    def _get_collection(self):
        if self._collection is not None:
            return self._collection

        try:
            import chromadb
        except ImportError as exc:
            raise VectorStoreError(
                "Vector storage requires 'chromadb'. Install it with: pip install chromadb"
            ) from exc

        try:
            Path(self.persist_dir).mkdir(parents=True, exist_ok=True)
            self._client = chromadb.PersistentClient(path=self.persist_dir)
            self._collection = self._client.get_or_create_collection(
                name=self.COLLECTION_NAME,
                metadata={
                    "hnsw:space": "cosine",
                    "embedding_model": self.embedding_model,
                },
            )
            return self._collection
        except Exception as exc:
            raise VectorStoreError(f"Failed to initialize ChromaDB collection: {exc}") from exc

    def upsert_chunks(
        self,
        chunks: List[TextChunk],
        embeddings: List[List[float]],
        doc_version: int = 1,
    ) -> None:
        """Insert or update chunk embeddings in ChromaDB."""
        if not chunks:
            return
        if len(chunks) != len(embeddings):
            raise VectorStoreError("Chunk count does not match embedding count.")

        collection = self._get_collection()
        try:
            collection.upsert(
                ids=[c.chunk_id for c in chunks],
                embeddings=embeddings,
                documents=[c.text for c in chunks],
                metadatas=[
                    {
                        "document_id": c.document_id,
                        "filename": c.filename,
                        "page_number": c.page_number if c.page_number is not None else -1,
                        "chunk_index": c.chunk_index,
                        "doc_version": doc_version,
                    }
                    for c in chunks
                ],
            )
        except Exception as exc:
            raise VectorStoreError(f"Failed to upsert chunks into vector store: {exc}") from exc

    def query(
        self,
        query_embedding: List[float],
        top_k: int = 4,
        document_id: Optional[int] = None,
    ) -> List[Dict[str, Any]]:
        """Query ChromaDB for top-k similar chunks using cosine distance."""
        collection = self._get_collection()
        try:
            count = collection.count()
            if count == 0:
                return []

            n_results = min(max(1, top_k), count)
            where_filter = {"document_id": document_id} if document_id is not None else None

            results = collection.query(
                query_embeddings=[query_embedding],
                n_results=n_results,
                where=where_filter,
                include=["documents", "metadatas", "distances"],
            )
        except Exception as exc:
            raise VectorStoreError(f"Vector store query failed: {exc}") from exc

        ids = results.get("ids", [[]])[0]
        documents = results.get("documents", [[]])[0]
        metadatas = results.get("metadatas", [[]])[0]
        distances = results.get("distances", [[]])[0]

        hits: List[Dict[str, Any]] = []
        for chunk_id, text, meta, distance in zip(ids, documents, metadatas, distances):
            page_num = meta.get("page_number", -1)
            hits.append(
                {
                    "chunk_id": chunk_id,
                    "document_id": meta.get("document_id"),
                    "filename": meta.get("filename", "unknown"),
                    "page_number": page_num if page_num != -1 else None,
                    "chunk_index": meta.get("chunk_index", 0),
                    "text": text,
                    "distance": float(distance),
                    "similarity": round(max(0.0, 1.0 - float(distance)), 4),
                }
            )
        return hits

    def delete_document(self, document_id: int) -> None:
        """Delete all vectors belonging to a document ID."""
        collection = self._get_collection()
        try:
            collection.delete(where={"document_id": document_id})
        except Exception as exc:
            raise VectorStoreError(f"Failed to delete document vectors: {exc}") from exc

    def count(self) -> int:
        """Return total number of stored chunks."""
        collection = self._get_collection()
        return int(collection.count())


_vector_store: Optional[ChromaVectorStore] = None


def get_vector_store() -> ChromaVectorStore:
    """Return the singleton ChromaVectorStore instance."""
    global _vector_store
    if _vector_store is None:
        _vector_store = ChromaVectorStore()
    return _vector_store
