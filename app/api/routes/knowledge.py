from fastapi import APIRouter, HTTPException, status

from app.rag.embeddings import EmbeddingError
from app.rag.vector_store import VectorStoreError
from app.schemas.knowledge import KnowledgeQueryRequest, KnowledgeQueryResponse
from app.services.knowledge_service import KnowledgeService
from app.services.llm_client import LLMProviderError, ProviderRateLimitError, ProviderUnavailableError

router = APIRouter(tags=["Knowledge"])


def _get_service() -> KnowledgeService:
    return KnowledgeService()


@router.post("/query", response_model=KnowledgeQueryResponse)
def query_knowledge(payload: KnowledgeQueryRequest):
    """Answer a question grounded in uploaded knowledge base documents."""
    service = _get_service()
    try:
        return service.query(
            question=payload.question,
            top_k=payload.top_k,
            document_id=payload.document_id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    except ProviderRateLimitError as exc:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=str(exc))
    except ProviderUnavailableError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc))
    except (LLMProviderError, EmbeddingError, VectorStoreError) as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc))
