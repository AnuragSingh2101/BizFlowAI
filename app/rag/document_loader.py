import io
from dataclasses import dataclass
from pathlib import Path
from typing import List, Optional

ALLOWED_EXTENSIONS = {".pdf", ".txt"}


class DocumentLoadError(Exception):
    """Raised when a document cannot be loaded or validated."""


@dataclass
class LoadedPage:
    """Represents extracted text from a single page or text document."""
    text: str
    page_number: Optional[int] = None


def validate_file_extension(filename: str) -> str:
    """Validate and return lowercase file extension."""
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise DocumentLoadError(
            f"Unsupported file type '{ext or 'unknown'}'. Only PDF (.pdf) and TXT (.txt) files are supported."
        )
    return ext


def load_document_bytes(content: bytes, filename: str) -> List[LoadedPage]:
    """Extract text pages from raw PDF or TXT file bytes.

    Treats all uploaded content as untrusted data and never executes it.
    """
    ext = validate_file_extension(filename)

    if not content or not content.strip():
        raise DocumentLoadError("Uploaded file is empty.")

    if ext == ".txt":
        return _load_txt_bytes(content)

    if ext == ".pdf":
        return _load_pdf_bytes(content)

    raise DocumentLoadError(f"Unsupported file type '{ext}'.")


def _load_txt_bytes(content: bytes) -> List[LoadedPage]:
    """Safely decode plain text bytes."""
    for encoding in ("utf-8", "utf-8-sig", "latin-1"):
        try:
            text = content.decode(encoding)
            break
        except UnicodeDecodeError:
            continue
    else:
        raise DocumentLoadError("Could not decode TXT file as UTF-8 or Latin-1 text.")

    if not text.strip():
        raise DocumentLoadError("TXT document contains no readable text.")

    return [LoadedPage(text=text, page_number=1)]


def _load_pdf_bytes(content: bytes) -> List[LoadedPage]:
    """Extract text per page from PDF bytes using pypdf."""
    if not content.startswith(b"%PDF"):
        raise DocumentLoadError("Invalid PDF content: file header does not match PDF format.")

    try:
        from pypdf import PdfReader
    except ImportError as exc:
        raise DocumentLoadError(
            "PDF support requires 'pypdf'. Install it with: pip install pypdf"
        ) from exc

    try:
        reader = PdfReader(io.BytesIO(content))
    except Exception as exc:
        raise DocumentLoadError(f"Malformed or unreadable PDF file: {exc}") from exc

    if len(reader.pages) == 0:
        raise DocumentLoadError("PDF file contains no pages.")

    pages: List[LoadedPage] = []
    for idx, page in enumerate(reader.pages, start=1):
        try:
            page_text = page.extract_text() or ""
        except Exception as exc:
            raise DocumentLoadError(f"Failed to extract text from PDF page {idx}: {exc}") from exc

        if page_text.strip():
            pages.append(LoadedPage(text=page_text, page_number=idx))

    if not pages:
        raise DocumentLoadError(
            "No extractable text found in PDF. This appears to be a scanned/image-only PDF and requires OCR."
        )

    return pages
