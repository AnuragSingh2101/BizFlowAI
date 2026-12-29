import hashlib
import logging
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from app.core.config import (
    DOCUMENT_UPLOAD_DIR,
    MAX_UPLOAD_SIZE_MB,
    RAG_CHUNK_OVERLAP,
    RAG_CHUNK_SIZE,
)
from app.database.db import get_connection
from app.rag.chunker import chunk_pages
from app.rag.document_loader import DocumentLoadError, load_document_bytes, validate_file_extension
from app.rag.embeddings import EmbeddingService, get_embedding_service
from app.rag.vector_store import ChromaVectorStore, get_vector_store

logger = logging.getLogger(__name__)


class DocumentServiceError(Exception):
    """Base error for document service operations."""


class DuplicateDocumentError(DocumentServiceError):
    """Raised when a document with identical content hash already exists."""


class DocumentTooLargeError(DocumentServiceError):
    """Raised when uploaded file exceeds MAX_UPLOAD_SIZE_MB."""


class DocumentNotFoundError(DocumentServiceError):
    """Raised when a requested document ID does not exist."""


class DocumentService:
    """Manages document validation, storage, SQLite metadata, chunking, and vector indexing."""

    def __init__(
        self,
        upload_dir: str = DOCUMENT_UPLOAD_DIR,
        max_size_mb: int = MAX_UPLOAD_SIZE_MB,
        chunk_size: int = RAG_CHUNK_SIZE,
        chunk_overlap: int = RAG_CHUNK_OVERLAP,
        embedding_service: Optional[EmbeddingService] = None,
        vector_store: Optional[ChromaVectorStore] = None,
    ):
        self.upload_dir = Path(upload_dir)
        self.max_size_bytes = max_size_mb * 1024 * 1024
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.embedding_service = embedding_service or get_embedding_service()
        self.vector_store = vector_store or get_vector_store()

    def _now(self) -> str:
        return datetime.now(timezone.utc).isoformat()

    def _safe_original_name(self, filename: str) -> str:
        # Strip any directory components to prevent path traversal
        return Path(filename or "document.txt").name

    def list_documents(self) -> List[Dict[str, Any]]:
        with get_connection() as conn:
            rows = conn.execute("SELECT * FROM documents ORDER BY id DESC").fetchall()
            return [dict(r) for r in rows]

    def get_document(self, document_id: int) -> Dict[str, Any]:
        with get_connection() as conn:
            row = conn.execute("SELECT * FROM documents WHERE id = ?", (document_id,)).fetchone()
        if row is None:
            raise DocumentNotFoundError(f"Document {document_id} not found.")
        return dict(row)

    def get_document_by_hash(self, content_hash: str) -> Optional[Dict[str, Any]]:
        with get_connection() as conn:
            row = conn.execute(
                "SELECT * FROM documents WHERE content_hash = ?", (content_hash,)
            ).fetchone()
        return dict(row) if row else None

    def ingest_document(self, content: bytes, filename: str) -> Dict[str, Any]:
        """Validate, store, chunk, embed, and index an uploaded PDF or TXT document."""
        safe_name = self._safe_original_name(filename)
        ext = validate_file_extension(safe_name)

        if not content:
            raise DocumentLoadError("Uploaded file is empty.")

        if len(content) > self.max_size_bytes:
            raise DocumentTooLargeError(
                f"File exceeds maximum allowed size of {self.max_size_bytes // (1024 * 1024)} MB."
            )

        content_hash = hashlib.sha256(content).hexdigest()
        existing = self.get_document_by_hash(content_hash)
        if existing is not None:
            raise DuplicateDocumentError(
                f"Duplicate document: identical content already uploaded as '{existing['original_filename']}' (id={existing['id']})."
            )

        # Extract and validate document content BEFORE persisting
        pages = load_document_bytes(content, safe_name)

        self.upload_dir.mkdir(parents=True, exist_ok=True)
        stored_filename = f"{uuid.uuid4().hex}{ext}"
        stored_path = self.upload_dir / stored_filename
        now = self._now()

        # Insert SQLite row in Processing state
        with get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO documents
                (original_filename, stored_filename, file_type, file_size, content_hash, chunk_count, status, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, 0, 'Processing', ?, ?)
                """,
                (safe_name, stored_filename, ext.lstrip("."), len(content), content_hash, now, now),
            )
            doc_id = cursor.lastrowid
            conn.commit()

        try:
            stored_path.write_bytes(content)

            chunks = chunk_pages(
                pages=pages,
                document_id=doc_id,
                filename=safe_name,
                chunk_size=self.chunk_size,
                chunk_overlap=self.chunk_overlap,
            )
            if not chunks:
                raise DocumentLoadError("No usable text chunks could be created from this document.")

            embeddings = self.embedding_service.embed_texts([c.text for c in chunks])
            self.vector_store.upsert_chunks(chunks=chunks, embeddings=embeddings, doc_version=1)

            with get_connection() as conn:
                conn.execute(
                    """
                    UPDATE documents
                    SET chunk_count = ?, status = 'Completed', updated_at = ?, processing_error = NULL
                    WHERE id = ?
                    """,
                    (len(chunks), self._now(), doc_id),
                )
                conn.commit()

            return self.get_document(doc_id)

        except Exception as exc:
            logger.warning("Document ingestion failed for id=%s: %s", doc_id, exc)
            # Recoverable cleanup: remove partial vectors and stored file
            try:
                self.vector_store.delete_document(doc_id)
            except Exception:
                pass
            if stored_path.exists():
                try:
                    stored_path.unlink()
                except Exception:
                    pass

            with get_connection() as conn:
                conn.execute(
                    """
                    UPDATE documents
                    SET status = 'Failed', processing_error = ?, updated_at = ?
                    WHERE id = ?
                    """,
                    (str(exc)[:500], self._now(), doc_id),
                )
                conn.commit()

            raise DocumentServiceError(f"Failed to process document: {exc}") from exc

    def delete_document(self, document_id: int) -> Dict[str, Any]:
        """Delete document metadata, stored file, and associated ChromaDB vectors."""
        doc = self.get_document(document_id)

        try:
            self.vector_store.delete_document(document_id)
        except Exception as exc:
            logger.warning("Could not delete vectors for doc id=%s: %s", document_id, exc)

        stored_path = self.upload_dir / doc["stored_filename"]
        if stored_path.exists():
            try:
                stored_path.unlink()
            except Exception as exc:
                logger.warning("Could not remove stored file %s: %s", stored_path, exc)

        with get_connection() as conn:
            conn.execute("DELETE FROM documents WHERE id = ?", (document_id,))
            conn.commit()

        return {
            "deleted": True,
            "id": document_id,
            "message": f"Document '{doc['original_filename']}' and its indexed chunks were deleted.",
        }
