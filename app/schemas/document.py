from typing import List, Optional

from pydantic import BaseModel, Field


class DocumentResponse(BaseModel):
    """Metadata returned for an uploaded knowledge-base document."""
    id: int
    original_filename: str
    stored_filename: str
    file_type: str
    file_size: int
    content_hash: str
    chunk_count: int = 0
    status: str = Field(..., pattern="^(Pending|Processing|Completed|Failed)$")
    created_at: str
    updated_at: Optional[str] = None
    processing_error: Optional[str] = None


class DocumentStatusResponse(BaseModel):
    """Status summary for a single document."""
    id: int
    original_filename: str
    status: str
    chunk_count: int = 0
    processing_error: Optional[str] = None


class DocumentDeleteResponse(BaseModel):
    """Confirmation returned after deleting a document."""
    deleted: bool
    id: int
    message: str


class DocumentListResponse(BaseModel):
    """List wrapper for documents."""
    documents: List[DocumentResponse]
    total: int
