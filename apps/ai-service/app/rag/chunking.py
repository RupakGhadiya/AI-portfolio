"""Simple, dependency-free text chunking.

Splits on blank lines into paragraphs, then greedily packs paragraphs into
chunks of ~`target_chars` with a small character overlap between consecutive
chunks so context isn't lost at boundaries. Good enough for markdown resume /
project docs; can be upgraded to token-aware semantic chunking later.
"""

from __future__ import annotations

import re


def chunk_text(
    text: str,
    target_chars: int = 1200,
    overlap_chars: int = 150,
) -> list[str]:
    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    chunks: list[str] = []
    current = ""

    for para in paragraphs:
        if current and len(current) + len(para) + 2 > target_chars:
            chunks.append(current.strip())
            tail = current[-overlap_chars:] if overlap_chars else ""
            current = f"{tail}\n\n{para}" if tail else para
        else:
            current = f"{current}\n\n{para}" if current else para

    if current.strip():
        chunks.append(current.strip())
    return chunks
