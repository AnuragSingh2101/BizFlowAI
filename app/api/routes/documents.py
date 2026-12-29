from fastapi import APIRouter, File, HTTPException, UploadFile, status

from app.rag.document_loader import DocumentLoadError
from app.schemas.document import (
    DocumentDeleteResponse,
    DocumentListResponse,
    DocumentResponse,
    DocumentStatusResponse,
)
from app.services.document_service import (
    DocumentNotFoundError,
    DocumentService,
    DocumentServiceError,
    DocumentTooLargeError,
    DuplicateDocumentError,
)

router = APIRouter(tags=["Documents"])


def _get_service() -> DocumentService:
    return DocumentService()


@router.post("/upload", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(file: UploadFile = File(...)):
    """Upload, validate, chunk, embed, and index a PDF or TXT document."""
    service = _get_service()
    try:
        content = await file.read()
        result = service.ingest_document(content=content, filename=file.filename or "")
        return result
    except DuplicateDocumentError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
    except DocumentTooLargeError as exc:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail=str(exc))
    except DocumentLoadError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    except DocumentServiceError as exc:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc))


@router.get("/", response_model=DocumentListResponse)
def list_documents():
    """List all uploaded documents and their processing statuses."""
    docs = _get_service().list_documents()
    return {"documents": docs, "total": len(docs)}


@router.get("/{document_id}", response_model=DocumentResponse)
def get_document(document_id: int):
    """Retrieve metadata for a single document."""
    try:
        return _get_service().get_document(document_id)
    except DocumentNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.get("/{document_id}/status", response_model=DocumentStatusResponse)
def get_document_status(document_id: int):
    """Retrieve the processing status and chunk count for a document."""
    try:
        doc = _get_service().get_document(document_id)
        return {
            "id": doc["id"],
            "original_filename": doc["original_filename"],
            "status": doc["status"],
            "chunk_count": doc["chunk_count"],
            "processing_error": doc.get("processing_error"),
        }
    except DocumentNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.delete("/{document_id}", response_model=DocumentDeleteResponse)
def delete_document(document_id: int):
    """Safely remove a document, its stored file, and its indexed vectors."""
    try:
        return _get_service().delete_document(document_id)
    except DocumentNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
