from typing import List, Optional

from pydantic import BaseModel, Field


class KnowledgeQueryRequest(BaseModel):
    """Request payload for RAG question answering."""
    question: str = Field(..., min_length=1, max_length=2000)
    top_k: Optional[int] = Field(default=None, ge=1, le=10)
    document_id: Optional[int] = Field(default=None, ge=1)


class KnowledgeSource(BaseModel):
    """Verified source citation pointing to a retrieved chunk."""
    document_id: int
    filename: str
    page_number: Optional[int] = None
    chunk_id: str


class KnowledgeQueryResponse(BaseModel):
    """Structured RAG response from Gemini grounded in retrieved chunks."""
    question: str
    answer: str
    sources: List[KnowledgeSource] = Field(default_factory=list)
    retrieval_count: int = 0
    status: str
    provider: str
    model: str
