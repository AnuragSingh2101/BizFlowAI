import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.rag.chunker import chunk_pages
from app.rag.document_loader import DocumentLoadError, LoadedPage, load_document_bytes
from app.rag.rag_pipeline import RAGPipeline
from app.rag.retriever import Retriever
from app.rag.text_cleaner import clean_text
from app.services import llm_client

client = TestClient(app)


# --- Document loader tests ---

def test_load_valid_txt():
    pages = load_document_bytes(b"Hello Nexa Digital Solutions.\nPricing starts at INR 20,000.", "pricing.txt")
    assert len(pages) == 1
    assert "INR 20,000" in pages[0].text
    assert pages[0].page_number == 1


def test_load_empty_txt_rejected():
    with pytest.raises(DocumentLoadError):
        load_document_bytes(b"   \n  ", "empty.txt")


def test_load_unsupported_extension_rejected():
    with pytest.raises(DocumentLoadError):
        load_document_bytes(b"data", "notes.docx")


def test_load_malformed_pdf_rejected():
    with pytest.raises(DocumentLoadError):
        load_document_bytes(b"not a real pdf", "bad.pdf")


# --- Text cleaner & chunker tests ---

def test_clean_text_preserves_paragraphs_and_prices():
    raw = "  Pricing   Guide \r\n\r\n\r\nBasic:  INR 20,000.\tE-com: INR 40,000.  "
    cleaned = clean_text(raw)
    assert "Pricing Guide" in cleaned
    assert "INR 20,000" in cleaned
    assert "\n\n" in cleaned
    assert "\r" not in cleaned


def test_chunk_pages_respects_size_and_metadata():
    long_text = ("Nexa builds modern websites and e-commerce stores starting at INR 40,000. " * 25).strip()
    pages = [LoadedPage(text=long_text, page_number=2)]
    chunks = chunk_pages(pages, document_id=7, filename="services.txt", chunk_size=300, chunk_overlap=50)

    assert len(chunks) > 1
    assert all(c.document_id == 7 for c in chunks)
    assert all(c.filename == "services.txt" for c in chunks)
    assert all(c.page_number == 2 for c in chunks)
    assert all(c.chunk_id.startswith("doc7_chunk") for c in chunks)
    assert all(len(c.text) <= 300 for c in chunks)


def test_chunk_pages_empty_returns_empty_list():
    assert chunk_pages([LoadedPage(text="   ", page_number=1)], document_id=1, filename="empty.txt") == []


# --- RAG pipeline tests (mocked retriever & Gemini) ---

class _FakeRetriever(Retriever):
    def __init__(self, hits):
        self._hits = hits

    def retrieve(self, question, top_k=None, max_distance=None, document_id=None):
        return self._hits


def test_rag_pipeline_abstains_without_calling_gemini(monkeypatch):
    called = {"count": 0}

    def fake_llm(system_prompt, user_prompt, schema):
        called["count"] += 1
        return {"answer": "should not run", "cited_chunk_ids": [], "sufficient_evidence": False}

    monkeypatch.setattr(llm_client, "generate_llm_response", fake_llm)

    pipeline = RAGPipeline(retriever=_FakeRetriever([]))
    result = pipeline.answer_question("Does the company provide medical insurance?")

    assert result["status"] == "insufficient_evidence"
    assert result["sources"] == []
    assert result["retrieval_count"] == 0
    assert called["count"] == 0


def test_rag_pipeline_grounded_answer_filters_invalid_citations(monkeypatch):
    hits = [
        {
            "chunk_id": "doc1_chunk0",
            "document_id": 1,
            "filename": "pricing.txt",
            "page_number": 1,
            "text": "E-Commerce Development starts at INR 40,000.",
            "distance": 0.2,
            "similarity": 0.8,
        }
    ]

    def fake_llm(system_prompt, user_prompt, schema):
        return {
            "answer": "E-commerce development starts at INR 40,000.",
            "cited_chunk_ids": ["doc1_chunk0", "fake_chunk_99"],
            "sufficient_evidence": True,
        }

    monkeypatch.setattr(llm_client, "generate_llm_response", fake_llm)

    pipeline = RAGPipeline(retriever=_FakeRetriever(hits))
    result = pipeline.answer_question("What is the starting price for e-commerce?")

    assert result["status"] == "answered"
    assert result["retrieval_count"] == 1
    assert len(result["sources"]) == 1
    assert result["sources"][0]["chunk_id"] == "doc1_chunk0"
    assert result["sources"][0]["filename"] == "pricing.txt"


# --- API endpoint tests ---

def test_documents_list_endpoint():
    response = client.get("/api/documents/")
    assert response.status_code == 200
    body = response.json()
    assert "documents" in body
    assert "total" in body


def test_document_not_found_returns_404():
    response = client.get("/api/documents/999999")
    assert response.status_code == 404


def test_upload_unsupported_file_returns_400():
    response = client.post(
        "/api/documents/upload",
        files={"file": ("notes.exe", b"binary", "application/octet-stream")},
    )
    assert response.status_code == 400


def test_knowledge_query_validation_error_on_empty_question():
    response = client.post("/api/knowledge/query", json={"question": ""})
    assert response.status_code == 422
