import re
from dataclasses import dataclass
from typing import List, Optional

from app.core.config import RAG_CHUNK_OVERLAP, RAG_CHUNK_SIZE
from app.rag.document_loader import LoadedPage
from app.rag.text_cleaner import clean_text


@dataclass
class TextChunk:
    """A single chunk of document text with metadata."""
    chunk_id: str
    document_id: int
    filename: str
    page_number: Optional[int]
    chunk_index: int
    text: str


def _split_into_segments(text: str, max_len: int) -> List[str]:
    """Split text preferring paragraph, then sentence, then word boundaries."""
    if len(text) <= max_len:
        return [text]

    paragraphs = [p.strip() for p in re.split(r"\n{2,}", text) if p.strip()]
    segments: List[str] = []

    for para in paragraphs:
        if len(para) <= max_len:
            segments.append(para)
            continue

        # Fall back to sentence splitting
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", para) if s.strip()]
        for sentence in sentences:
            if len(sentence) <= max_len:
                segments.append(sentence)
            else:
                # Fall back to hard word/character split
                words = sentence.split(" ")
                current = ""
                for word in words:
                    if not current:
                        current = word
                    elif len(current) + 1 + len(word) <= max_len:
                        current = f"{current} {word}"
                    else:
                        segments.append(current)
                        current = word
                if current:
                    segments.append(current)

    return segments


def chunk_pages(
    pages: List[LoadedPage],
    document_id: int,
    filename: str,
    chunk_size: int = RAG_CHUNK_SIZE,
    chunk_overlap: int = RAG_CHUNK_OVERLAP,
) -> List[TextChunk]:
    """Clean and split loaded document pages into overlapping TextChunks."""
    if chunk_size <= 0:
        raise ValueError("chunk_size must be positive")
    if chunk_overlap < 0 or chunk_overlap >= chunk_size:
        raise ValueError("chunk_overlap must be >= 0 and < chunk_size")

    chunks: List[TextChunk] = []
    chunk_index = 0

    for page in pages:
        cleaned = clean_text(page.text)
        if not cleaned:
            continue

        segments = _split_into_segments(cleaned, chunk_size)
        current_text = ""

        for seg in segments:
            candidate = seg if not current_text else f"{current_text}\n\n{seg}"
            if len(candidate) <= chunk_size:
                current_text = candidate
            else:
                if current_text.strip():
                    chunks.append(
                        TextChunk(
                            chunk_id=f"doc{document_id}_chunk{chunk_index}",
                            document_id=document_id,
                            filename=filename,
                            page_number=page.page_number,
                            chunk_index=chunk_index,
                            text=current_text.strip(),
                        )
                    )
                    chunk_index += 1

                    # Preserve trailing overlap
                    overlap_text = current_text[-chunk_overlap:].strip() if chunk_overlap > 0 else ""
                    current_text = f"{overlap_text}\n{seg}".strip() if overlap_text else seg
                    if len(current_text) > chunk_size:
                        current_text = seg[:chunk_size]
                else:
                    current_text = seg[:chunk_size]

        if current_text.strip():
            chunks.append(
                TextChunk(
                    chunk_id=f"doc{document_id}_chunk{chunk_index}",
                    document_id=document_id,
                    filename=filename,
                    page_number=page.page_number,
                    chunk_index=chunk_index,
                    text=current_text.strip(),
                )
            )
            chunk_index += 1

    return chunks
