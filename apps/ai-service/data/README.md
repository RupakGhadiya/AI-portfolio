# Knowledge base source data

These markdown files are the RAG corpus for RupakGPT. The ingestion script
(`python -m scripts.ingest`) chunks, embeds, and upserts them into Qdrant.

⚠️ **All content here is PLACEHOLDER.** Replace it with Rupak's real resume,
projects, skills, and story, then re-run the ingest script. Keep it accurate —
RupakGPT will only ever say what's in these files.

- `resume.md` — summary + experience
- `skills.md` — skills matrix
- `personality.md` — "about the human" (motivation, learning style, team fit)
- `projects/*.md` — one file per project case study

`README.md` files are skipped by the ingester.
