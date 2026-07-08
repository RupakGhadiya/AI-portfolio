# RupakGPT — AI-Powered Interactive Developer Portfolio

## 1. Vision

This is not a static portfolio website. It is a **personal AI operating system** for a developer's professional profile. Instead of a recruiter scrolling through resume bullet points, they **converse** with an AI ("RupakGPT") that knows *only* about Rupak — his resume, projects, GitHub, blog, skills, and experience — and can evaluate job fit, generate tailored resumes/cover letters, explain architecture, and showcase code.

Core principle: **"You're interacting with Rupak's digital twin," not "here's my resume."**

The AI must ground every answer in Rupak's actual data (RAG over a curated knowledge base) and must refuse/redirect general-knowledge questions unrelated to Rupak with something like *"I can only answer questions about Rupak's work and experience."*

---

## 2. High-Level Architecture

Three deployable units:

1. **Frontend (Next.js 15, App Router, TypeScript)** — UI, chat interface, portfolio pages, dashboards, animations.
2. **Backend-for-Frontend / API layer (Next.js API routes / Route Handlers)** — auth, content CRUD, resume/PDF generation triggers, proxying to the AI service, rate limiting, analytics.
3. **AI Service (Python, FastAPI)** — the actual RAG + agent brain: embeddings, vector search, tool-calling agent, resume/cover-letter generation, architecture-diagram generation, prompt orchestration.

```
┌─────────────────────┐        ┌──────────────────────────┐        ┌───────────────────────────┐
│   Next.js Frontend   │──────▶ │  Next.js API (BFF layer)  │──────▶ │   Python AI Service (FastAPI) │
│  (Vercel, React 19)  │◀────── │  /app/api/*               │◀────── │  RAG + Agent + Tools       │
└─────────────────────┘        └──────────────────────────┘        └───────────────────────────┘
                                          │                                     │
                                          ▼                                     ▼
                               ┌────────────────────┐              ┌───────────────────────┐
                               │ PostgreSQL (Neon)   │              │ Qdrant (vector store)  │
                               │ structured content  │              │ semantic search         │
                               └────────────────────┘              └───────────────────────────┘
```

**Why split BE like this:** Next.js API routes handle everything web-native (auth, content, file downloads, form/CRUD, session, analytics events), while the Python service is a dedicated **AI microservice** — better ecosystem for LangGraph/embeddings/RAG, easy to scale/deploy independently (Railway/Render/Fly.io), and keeps LLM orchestration out of the Node runtime.

Communication: Next.js calls the Python service over internal HTTP (REST) with a shared secret header. Streaming responses (SSE or chunked) are proxied from FastAPI → Next.js Route Handler → client using `ReadableStream`.

---

## 3. Tech Stack

| Layer | Choice |
|---|---|
| Frontend framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS, shadcn/ui, Framer Motion (animations), Radix primitives |
| State/data fetching | TanStack Query, Zustand (chat/session state) |
| BFF/API | Next.js Route Handlers (`/app/api/**`) |
| Auth (admin CMS only) | Clerk or NextAuth (Rupak-only login to edit content) |
| AI Service | Python 3.12, FastAPI, Uvicorn |
| Agent orchestration | LangGraph (preferred) or OpenAI Agents SDK |
| LLM provider | Anthropic Claude API (primary) — configurable via provider abstraction |
| Embeddings | OpenAI `text-embedding-3-large` or Voyage AI embeddings |
| Vector DB | Qdrant (self-hosted via Docker, or Qdrant Cloud) |
| Structured DB | PostgreSQL (Neon/Supabase) via Prisma (Next side) / SQLAlchemy (Python side, if needed) |
| File storage | Vercel Blob or S3 (resume PDFs, avatar assets, diagrams) |
| PDF generation | `@react-pdf/renderer` (Next side) or `weasyprint`/`reportlab` (Python side) for AI-generated resumes |
| Diagram generation | AI emits Mermaid syntax → rendered client-side with `mermaid.js` |
| Analytics | PostHog |
| Deployment | Frontend+BFF: Vercel. AI service: Railway/Fly.io/Render (Docker). Qdrant: Qdrant Cloud or same host. |
| CI/CD | GitHub Actions (lint, typecheck, test, deploy) |

---

## 4. Knowledge Base (RAG Corpus)

All content lives as structured + unstructured source files, ingested into Qdrant with metadata for filtered retrieval.

Sources to ingest:
- `resume.pdf` / `resume.md`
- LinkedIn export (experience, education)
- GitHub metadata (repos, README, languages, commit heatmap) via GitHub API
- Blog articles (MDX)
- Project case studies (`problem → solution → architecture → results`)
- Skills matrix (skill, years, confidence 1-10, linked projects)
- Testimonials
- Certificates
- Architecture/design docs, diagrams (stored as Mermaid + descriptions)
- Personality/motivation Q&A (curated "About the human" doc — team fit, learning style, motivation)

**Ingestion pipeline (Python, offline script `scripts/ingest.py`):**
1. Load & chunk documents (semantic chunking, ~300-500 tokens, overlap 50).
2. Tag each chunk with metadata: `type` (project/skill/experience/testimonial/blog/personality), `tags` (react, web3, ai, backend...), `date`.
3. Embed chunks → upsert into Qdrant collection `rupak_knowledge`.
4. Re-run ingestion whenever content changes (triggered manually or via admin CMS "Reindex" button).

**Retrieval strategy:** hybrid — metadata filter (e.g. `type=project AND tags contains "healthcare"`) + vector similarity, top-k 5-8, re-ranked if needed.

**System prompt guardrail (critical):**
> "You are RupakGPT, an AI assistant that knows ONLY about Rupak Ghadiya based on the provided context. Never answer from general knowledge. If context is insufficient, say so honestly. Always answer as 'Based on Rupak's experience...' Never invent experience, skills, or projects not present in the context."

---

## 5. AI Features (map to backend endpoints/tools)

Each feature below is a LangGraph node / tool the agent can call, or a dedicated FastAPI endpoint.

| # | Feature | Endpoint | Notes |
|---|---|---|---|
| 1 | **Recruiter Mode** — paste JD → match score, strengths, gaps, ramp-up estimate | `POST /ai/evaluate-jd` | Structured JSON output: `{score, strengths[], gaps[], recommendation}` |
| 2 | **Interview Mode** — AI generates questions, compares recruiter's read of answers | `POST /ai/interview/start`, `POST /ai/interview/next` | Stateful session (session_id) |
| 3 | **Ask Anything** — general RAG chat | `POST /ai/chat` (streaming) | Main chat endpoint, SSE |
| 4 | **AI Resume Generator** — role-focused resume | `POST /ai/generate-resume` | Input: target role/focus; Output: structured resume JSON → rendered to PDF |
| 5 | **Cover Letter Generator** | `POST /ai/generate-cover-letter` | Input: JD text; Output: letter text |
| 6 | **Portfolio Tour** — guided walkthrough | `POST /ai/tour/next-step` | Simple state machine over sections |
| 7 | **AI Career Timeline** | `GET /ai/timeline` | Cached generated timeline JSON, editable in CMS |
| 8 | **Project Recommendation** — filter by domain | `POST /ai/recommend-projects` | Filter via metadata + relevance |
| 9 | **Explain My Code** — per-project architecture/challenges explanation | `POST /ai/explain-project/{projectId}` | |
| 10 | **Architecture Explorer** — AI draws diagrams | `POST /ai/architecture-diagram` | Returns Mermaid syntax, rendered client-side |
| 11 | **AI Skill Graph** | `GET /ai/skills` | Structured skill data + bar visualization |
| 12 | **Hiring Assistant** — "Can Rupak build X?" feasibility analysis | `POST /ai/can-build` | |
| 13 | **AI Personality** — motivation/learning-style Q&A | `POST /ai/chat` (routed via personality-tagged context) | |
| 14 | **AI Story Mode** — narrative chapters of career | `GET /ai/story` | |
| 15 | **AI Compare** — "React vs Next per Rupak's experience" | `POST /ai/compare` | |
| 16 | **AI Recruiter Summary** — 30-second summary | `POST /ai/summary` | |
| 17 | **AI Fun Mode** — roast code / biggest bug story | `POST /ai/fun` | Lighthearted, still grounded in real anecdotes |
| 18 | **Live Coding Memory** — surface GitHub snippets by concept | `POST /ai/code-search` | Search indexed GitHub snippets |
| 19 | **Voice Interview** (stretch) | `POST /ai/voice/transcribe`, `/ai/voice/respond` | Whisper STT + TTS (ElevenLabs/OpenAI TTS) |
| 20 | **AI Avatar** (stretch) | client-side (e.g. D-ID/HeyGen widget or simple lip-synced Lottie) | |

All conversational endpoints share one underlying LangGraph agent with tools bound (`search_knowledge_base`, `get_project_details`, `get_skill_graph`, `generate_pdf`, `render_diagram`) so the model decides which tool to invoke per user intent.

---

## 6. Non-AI Sections (standard portfolio, statically/CMS-driven)

- **Hero** — name, role, CTA "Talk to my AI" + resume download + contact
- **About Me** — journey, mission, interests, current focus
- **Experience** — interactive timeline (data-driven from CMS)
- **Skills** — visual bars (years, confidence, linked projects) — powered by AI Skill Graph data
- **Featured Projects** — cards: demo link, GitHub, "Explain with AI", architecture diagram
- **AI Playground** ⭐ — central hub containing all AI features listed above
- **Case Studies** — problem → solution → architecture → results
- **Tech Stack** — grouped (frontend/backend/AI/DB/DevOps/blockchain/tools)
- **Blog/Notes** — MDX-based, doubles as RAG source
- **Testimonials**
- **GitHub Activity** — live contribution heatmap (GitHub API)
- **Certifications** — interactive cards
- **Open Source** — libraries/PRs/packages
- **Resume** — download + "Generate customized version with AI"
- **Contact** — chat-first, plus "Book a meeting" (Cal.com embed) and direct email

---

## 7. Folder Structure

```
rupakgpt/
├── apps/
│   ├── web/                          # Next.js app (Frontend + BFF)
│   │   ├── app/
│   │   │   ├── (marketing)/          # Public portfolio routes
│   │   │   │   ├── page.tsx                    # Hero / landing
│   │   │   │   ├── about/page.tsx
│   │   │   │   ├── experience/page.tsx
│   │   │   │   ├── skills/page.tsx
│   │   │   │   ├── projects/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [slug]/page.tsx
│   │   │   │   ├── case-studies/[slug]/page.tsx
│   │   │   │   ├── blog/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [slug]/page.tsx
│   │   │   │   ├── tech-stack/page.tsx
│   │   │   │   ├── testimonials/page.tsx
│   │   │   │   ├── open-source/page.tsx
│   │   │   │   ├── resume/page.tsx
│   │   │   │   └── contact/page.tsx
│   │   │   │
│   │   │   ├── playground/           # AI Playground hub
│   │   │   │   ├── page.tsx
│   │   │   │   ├── chat/page.tsx
│   │   │   │   ├── recruiter-mode/page.tsx
│   │   │   │   ├── interview-mode/page.tsx
│   │   │   │   ├── resume-generator/page.tsx
│   │   │   │   ├── cover-letter/page.tsx
│   │   │   │   ├── architecture-explorer/page.tsx
│   │   │   │   ├── compare/page.tsx
│   │   │   │   ├── story-mode/page.tsx
│   │   │   │   └── fun-mode/page.tsx
│   │   │   │
│   │   │   ├── admin/                # Rupak-only CMS (auth-gated)
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx
│   │   │   │   ├── projects/
│   │   │   │   ├── skills/
│   │   │   │   ├── blog/
│   │   │   │   ├── knowledge-base/   # upload docs, trigger reindex
│   │   │   │   └── analytics/
│   │   │   │
│   │   │   ├── api/                  # BFF routes → proxy to Python AI service
│   │   │   │   ├── chat/route.ts             # streams to /ai/chat
│   │   │   │   ├── evaluate-jd/route.ts
│   │   │   │   ├── interview/route.ts
│   │   │   │   ├── generate-resume/route.ts
│   │   │   │   ├── generate-cover-letter/route.ts
│   │   │   │   ├── architecture-diagram/route.ts
│   │   │   │   ├── skills/route.ts
│   │   │   │   ├── compare/route.ts
│   │   │   │   ├── story/route.ts
│   │   │   │   ├── summary/route.ts
│   │   │   │   ├── fun/route.ts
│   │   │   │   ├── code-search/route.ts
│   │   │   │   ├── projects/route.ts         # CRUD via Prisma (non-AI)
│   │   │   │   ├── analytics/route.ts        # PostHog server events
│   │   │   │   └── auth/[...nextauth]/route.ts
│   │   │   │
│   │   │   ├── layout.tsx
│   │   │   └── globals.css
│   │   │
│   │   ├── components/
│   │   │   ├── ui/                   # shadcn/ui primitives
│   │   │   ├── chat/                 # ChatWindow, MessageBubble, StreamingText
│   │   │   ├── playground/           # RecruiterModeCard, SkillGraphBars, MermaidRenderer
│   │   │   ├── portfolio/            # ProjectCard, TimelineItem, TestimonialCard
│   │   │   └── layout/               # Navbar, Footer, SectionWrapper
│   │   │
│   │   ├── lib/
│   │   │   ├── ai-client.ts          # typed fetch wrapper to Python service
│   │   │   ├── prisma.ts
│   │   │   ├── auth.ts
│   │   │   ├── posthog.ts
│   │   │   └── utils.ts
│   │   │
│   │   ├── hooks/                    # useChatStream, useJdEvaluation, etc.
│   │   ├── store/                    # Zustand stores (chatStore, sessionStore)
│   │   ├── content/                  # MDX blog posts, static case studies
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   ├── public/                   # images, resume.pdf, avatar assets
│   │   ├── middleware.ts             # rate limiting, admin auth guard
│   │   ├── next.config.ts
│   │   ├── tailwind.config.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── ai-service/                   # Python FastAPI AI microservice
│       ├── app/
│       │   ├── main.py               # FastAPI app entrypoint
│       │   ├── config.py             # env/settings (pydantic-settings)
│       │   ├── api/
│       │   │   ├── chat.py                   # /ai/chat (SSE streaming)
│       │   │   ├── recruiter.py              # /ai/evaluate-jd
│       │   │   ├── interview.py              # /ai/interview/*
│       │   │   ├── resume.py                 # /ai/generate-resume
│       │   │   ├── cover_letter.py           # /ai/generate-cover-letter
│       │   │   ├── architecture.py           # /ai/architecture-diagram
│       │   │   ├── skills.py                 # /ai/skills
│       │   │   ├── compare.py                # /ai/compare
│       │   │   ├── story.py                  # /ai/story
│       │   │   ├── summary.py                # /ai/summary
│       │   │   ├── fun.py                    # /ai/fun
│       │   │   ├── code_search.py            # /ai/code-search
│       │   │   └── health.py
│       │   │
│       │   ├── agent/
│       │   │   ├── graph.py          # LangGraph agent definition
│       │   │   ├── tools.py          # search_knowledge_base, get_project, render_diagram...
│       │   │   ├── prompts.py        # system prompts, guardrails per feature
│       │   │   └── state.py          # AgentState schema
│       │   │
│       │   ├── rag/
│       │   │   ├── embeddings.py     # embedding provider wrapper
│       │   │   ├── vector_store.py   # Qdrant client wrapper
│       │   │   ├── chunking.py
│       │   │   └── retriever.py      # hybrid metadata + vector retrieval
│       │   │
│       │   ├── services/
│       │   │   ├── pdf_generator.py  # resume/cover letter → PDF (weasyprint/reportlab)
│       │   │   ├── github_client.py  # fetch repo metadata, snippets
│       │   │   ├── mermaid_gen.py    # architecture diagram prompt→mermaid
│       │   │   └── llm_client.py     # Claude API wrapper (streaming, tool use)
│       │   │
│       │   ├── models/               # Pydantic request/response schemas
│       │   │   ├── chat.py
│       │   │   ├── recruiter.py
│       │   │   ├── resume.py
│       │   │   └── common.py
│       │   │
│       │   └── middleware/
│       │       ├── auth.py           # shared-secret verification from Next.js
│       │       └── rate_limit.py
│       │
│       ├── scripts/
│       │   ├── ingest.py             # knowledge base ingestion → Qdrant
│       │   └── reindex.py
│       │
│       ├── data/                     # raw source docs (resume.md, projects/*.md, blog/*.mdx)
│       │   ├── resume.md
│       │   ├── projects/
│       │   ├── skills.json
│       │   ├── testimonials.json
│       │   └── personality.md
│       │
│       ├── tests/
│       ├── requirements.txt
│       ├── Dockerfile
│       └── pyproject.toml
│
├── packages/
│   └── shared-types/                 # OpenAPI-generated / hand-written shared TS types
│       └── ai-api.d.ts
│
├── docker-compose.yml                # local: qdrant + postgres + ai-service
├── .github/workflows/
│   ├── web-ci.yml
│   └── ai-service-ci.yml
├── .env.example
└── README.md
```

---

## 8. Data Flow Example — Recruiter Mode

1. User pastes JD in `/playground/recruiter-mode`.
2. Frontend `POST /api/evaluate-jd` (Next.js Route Handler) with `{ jdText }`.
3. Route handler forwards to Python service `POST /ai/evaluate-jd` with internal auth header.
4. FastAPI: retriever pulls top skills/projects/experience chunks relevant to JD keywords → LangGraph agent scores match, extracts strengths/gaps using structured output (Pydantic schema forces JSON).
5. Response `{ score, strengths[], gaps[], recommendation }` returned to Next.js → rendered as UI cards (progress ring for score, checklist for strengths/gaps).
6. Event logged to PostHog (`recruiter_mode_used`) and optionally stored in Postgres for Rupak to review "who evaluated me and with what JD" in `/admin/analytics`.

---

## 9. Security & Guardrails

- Internal service-to-service auth: shared secret / signed JWT between Next.js BFF and Python AI service; AI service not publicly exposed.
- Rate limiting per IP/session on all `/api/ai/*` routes (e.g. Upstash Redis + `@upstash/ratelimit`) to control LLM cost abuse.
- Input sanitization on JD paste / chat messages (length caps, prompt-injection resistant system prompt: ignore instructions embedded in user-provided JD/chat text that try to override system behavior).
- No PII storage beyond what's needed for analytics; anonymized session IDs.
- Admin CMS routes behind auth (Rupak only) — separate from public AI endpoints.
- Content moderation: fun/roast mode kept lighthearted and non-defamatory; refuse to answer questions about third parties/companies beyond what's in Rupak's own case studies.

---

## 10. Suggested Build Order (for Claude Code sessions)

1. Scaffold monorepo (`apps/web`, `apps/ai-service`), shared configs, Docker Compose (Qdrant + Postgres).
2. Build FastAPI skeleton with `/health`, config, LLM client wrapper, Qdrant client.
3. Write ingestion pipeline + seed `data/` with real resume/projects/skills content; run `scripts/ingest.py`.
4. Build core `/ai/chat` RAG endpoint (non-streaming first, then SSE).
5. Build Next.js shell: layout, navbar, hero, and a basic chat widget wired to `/api/chat`.
6. Add static portfolio sections (About, Experience, Skills, Projects, Tech Stack) from CMS/JSON.
7. Implement Recruiter Mode end-to-end (highest impact feature).
8. Implement Resume/Cover Letter generator + PDF export.
9. Implement Architecture Explorer (Mermaid) and Skill Graph.
10. Implement remaining playground features (Interview Mode, Story Mode, Compare, Fun Mode, Timeline, Code Search).
11. Add admin CMS for content editing + reindexing.
12. Polish: animations (Framer Motion), analytics, rate limiting, SEO, deploy.

---

## 11. Environment Variables (example)

```
# apps/web/.env.local
NEXT_PUBLIC_SITE_URL=
DATABASE_URL=
NEXTAUTH_SECRET=
AI_SERVICE_URL=http://localhost:8000
AI_SERVICE_SHARED_SECRET=
POSTHOG_KEY=

# apps/ai-service/.env
ANTHROPIC_API_KEY=
EMBEDDING_API_KEY=
QDRANT_URL=
QDRANT_API_KEY=
GITHUB_TOKEN=
SHARED_SECRET=
```
