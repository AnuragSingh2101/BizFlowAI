from typing import Any, Dict, Optional

from app.rag.rag_pipeline import RAGPipeline


class KnowledgeService:
    """Service layer for grounded RAG question answering."""

    def __init__(self, pipeline: Optional[RAGPipeline] = None):
        self.pipeline = pipeline or RAGPipeline()

    def query(
        self,
        question: str,
        top_k: Optional[int] = None,
        document_id: Optional[int] = None,
    ) -> Dict[str, Any]:
        return self.pipeline.answer_question(
            question=question,
            top_k=top_k,
            document_id=document_id,
        )
