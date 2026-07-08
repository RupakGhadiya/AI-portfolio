"""Knowledge-base ingestion: data/*.md → chunks → OpenAI embeddings → Qdrant.

Run from the ai-service directory (with the venv active, or via the container):

    python -m scripts.ingest

Re-run whenever content in data/ changes. It recreates the collection each time
(simple + idempotent for a small corpus).
"""

from __future__ import annotations

import re
import uuid
from pathlib import Path

from app.config import get_settings
from app.rag.chunking import chunk_text
from app.rag.embeddings import Embeddings
from app.rag.vector_store import VectorStore

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
EMBED_BATCH = 64


def infer_type(rel_path: Path) -> str:
    parts = {p.lower() for p in rel_path.parts}
    name = rel_path.stem.lower()
    if "projects" in parts:
        return "project"
    if "skill" in name:
        return "skill"
    if "personality" in name or "about" in name:
        return "personality"
    if "resume" in name or "experience" in name:
        return "experience"
    if "testimonial" in name:
        return "testimonial"
    return "general"


def derive_title(text: str, rel_path: Path) -> str:
    match = re.search(r"^#\s+(.+)$", text, flags=re.MULTILINE)
    if match:
        return match.group(1).strip()
    return rel_path.stem.replace("-", " ").replace("_", " ").title()


def main() -> None:
    settings = get_settings()
    embeddings = Embeddings(settings)
    store = VectorStore(settings)

    if not embeddings.enabled:
        raise SystemExit("OPENAI_API_KEY is not set — cannot embed. Set it in .env.")
    if not store.enabled:
        raise SystemExit("QDRANT_URL is not set — cannot upsert. Set it in .env.")
    if not DATA_DIR.exists():
        raise SystemExit(f"Data directory not found: {DATA_DIR}")

    files = sorted(DATA_DIR.rglob("*.md"))
    files = [f for f in files if f.name.lower() != "readme.md"]
    if not files:
        raise SystemExit(f"No .md files found under {DATA_DIR}")

    docs: list[dict] = []
    for path in files:
        rel = path.relative_to(DATA_DIR)
        text = path.read_text(encoding="utf-8")
        doc_type = infer_type(rel)
        title = derive_title(text, rel)
        for chunk in chunk_text(text):
            docs.append(
                {"text": chunk, "type": doc_type, "title": title, "source": str(rel)}
            )

    print(f"{len(files)} files → {len(docs)} chunks. Embedding with "
          f"{settings.openai_embedding_model} (dim={embeddings.dim})…")

    store.recreate_collection(embeddings.dim)

    ids: list[str] = []
    vectors: list[list[float]] = []
    payloads: list[dict] = []
    for i in range(0, len(docs), EMBED_BATCH):
        batch = docs[i : i + EMBED_BATCH]
        vecs = embeddings.embed([d["text"] for d in batch])
        for doc, vec in zip(batch, vecs):
            ids.append(str(uuid.uuid4()))
            vectors.append(vec)
            payloads.append(doc)
        print(f"  embedded {min(i + EMBED_BATCH, len(docs))}/{len(docs)}")

    store.upsert(ids, vectors, payloads)
    print(f"✓ Upserted {len(ids)} chunks into Qdrant collection "
          f"'{settings.qdrant_collection}'.")


if __name__ == "__main__":
    main()
