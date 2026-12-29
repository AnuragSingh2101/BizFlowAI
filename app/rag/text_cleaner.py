import re


def clean_text(text: str) -> str:
    """Normalize whitespace while preserving paragraphs, headings, prices, dates, and numbers."""
    if not text:
        return ""

    # Normalize line endings
    normalized = text.replace("\r\n", "\n").replace("\r", "\n")

    # Remove null bytes and non-printable control characters (keep \n and \t)
    normalized = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", normalized)

    # Collapse horizontal whitespace on each line while preserving leading indentation sparingly
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in normalized.split("\n")]

    # Rejoin preserving paragraph breaks (at most one blank line between paragraphs)
    cleaned_lines = []
    blank_count = 0
    for line in lines:
        if not line:
            blank_count += 1
            if blank_count == 1:
                cleaned_lines.append("")
        else:
            blank_count = 0
            cleaned_lines.append(line)

    return "\n".join(cleaned_lines).strip()
