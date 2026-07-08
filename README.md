# RupakGPT — AI-Powered Interactive Developer Portfolio

An AI operating system for a developer's professional profile. Instead of scrolling a resume, visitors **converse** with "RupakGPT" — an AI grounded (via RAG) only in Rupak's real projects, skills, and experience. It answers from a curated knowledge base and refuses off-topic questions.

See [PROJECT_SPEC.md](./PROJECT_SPEC.md) for the full product/architecture spec, and [CLAUDE.md](./CLAUDE.md) for build state, decisions, and conventions.

## Structure

```
apps/
  web/          Next.js 16 (App Router) — frontend + BFF API routes. Deploys to Vercel.
  ai-service/   Python FastAPI — RAG + agent brain. Deploys to Railway/Render/Fly (Docker).
docker-compose.yml   Local infra: Qdrant + Postgres + ai-service
```

**Flow:** browser → Next.js BFF (`/api/chat`) → FastAPI (`/ai/chat`) → retrieve from Qdrant → OpenAI → grounded answer.

## Prerequisites

- Node.js 20+ and npm
- Python 3.12+ (a local `.venv` is used for the AI service and the ingestion script)
- Docker (for Qdrant + Postgres + the AI service)
- An **OpenAI API key**

---

## Run the whole thing (recommended: Docker backend + local web)

This is the normal dev setup: infra + AI service in Docker, the Next.js app via `npm run dev`.

### 1. Configure environment

```bash
# Root env (used by docker-compose). Put your OpenAI key here.
cp .env.example .env
#   → edit .env:  OPENAI_API_KEY=sk-...

# AI-service env (used by the local venv for the ingestion script).
cp apps/ai-service/.env.example apps/ai-service/.env
#   → edit apps/ai-service/.env:  OPENAI_API_KEY=sk-...   (QDRANT_URL defaults to http://localhost:6333)

# Web env (defaults already point at localhost:8000 with the shared secret).
cp apps/web/.env.local.example apps/web/.env.local
```

> `SHARED_SECRET` (backend) and `AI_SERVICE_SHARED_SECRET` (web) must match. Both default to `dev-secret-change-me`.

### 2. Start backend infra (Qdrant + Postgres + AI service)

```bash
docker compose up -d --build
```

Services: AI service `:8000`, Qdrant `:6333`, Postgres `:5432`.
Check it: `curl localhost:8000/health` → `{"llm_enabled":true,"rag_enabled":true}`.

### 3. Ingest the knowledge base (one-time, and after any content change)

The AI only knows what's in `apps/ai-service/data/*.md`. Embed it into Qdrant:

```bash
cd apps/ai-service
python3 -m venv .venv && source .venv/bin/activate   # first time only
pip install -r requirements.txt                      # first time only
python -m scripts.ingest                              # chunks data/*.md → OpenAI embeddings → Qdrant
cd ../..
```

> ⚠️ The seed content in `apps/ai-service/data/` is **placeholder** — replace it with Rupak's real resume/projects/skills, then re-run `python -m scripts.ingest`.

### 4. Start the web app

```bash
cd apps/web
npm install            # first time only
npm run dev            # http://localhost:3000
```

Open **http://localhost:3000** and chat.

---

## Alternative: run the AI service locally (no Docker for the app)

You still need Qdrant. Start just Qdrant via Docker (`docker compose up -d qdrant`), then:

```bash
cd apps/ai-service
source .venv/bin/activate
python -m scripts.ingest            # if not already ingested
uvicorn app.main:app --reload       # http://localhost:8000
```

Then run the web app as in step 4.

---

## Quick verification

```bash
curl localhost:8000/health
# {"status":"ok","provider":"openai","llm_enabled":true,"rag_enabled":true}

curl -s -X POST localhost:3000/api/chat \
  -H 'content-type: application/json' \
  -d '{"message":"What is Rupak best at?"}'
```

## Useful commands

```bash
docker compose logs -f ai-service     # backend logs
docker compose up -d --build ai-service   # rebuild after AI-service code changes
docker compose down                   # stop backend infra
```

## Environment variables (summary)

| File | Key | Purpose |
|---|---|---|
| `.env` (root) | `OPENAI_API_KEY` | passed into the AI-service container by docker-compose |
| `.env` (root) | `SHARED_SECRET`, `OPENAI_MODEL`, `LLM_PROVIDER` | backend config |
| `apps/ai-service/.env` | `OPENAI_API_KEY`, `QDRANT_URL` | used by the local venv (ingestion / local uvicorn) |
| `apps/web/.env.local` | `AI_SERVICE_URL`, `AI_SERVICE_SHARED_SECRET` | BFF → AI-service connection |

Default LLM provider is **OpenAI** (`gpt-4o-mini`). Set `LLM_PROVIDER=anthropic` + `ANTHROPIC_API_KEY` to use Claude instead. Without a key, the service runs in **dev mode** (placeholder replies) so the stack still boots.

## Deployment

- **Vercel (frontend + BFF):** set Project **Root Directory** to `apps/web`. Env: `AI_SERVICE_URL` (deployed AI-service URL), `AI_SERVICE_SHARED_SECRET`, `NEXT_PUBLIC_SITE_URL`.
- **AI service:** deploy `apps/ai-service` as a Docker container to Railway / Render / Fly.io. Env: `SHARED_SECRET` (match Vercel), `OPENAI_API_KEY`, `QDRANT_URL`, `QDRANT_API_KEY`.
- **Qdrant:** Qdrant Cloud, or the same host as the AI service.

See [CLAUDE.md](./CLAUDE.md) → Deployment for details.
