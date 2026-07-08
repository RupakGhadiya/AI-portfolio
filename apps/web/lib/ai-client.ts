/**
 * Typed client for talking to the Python AI service.
 *
 * This runs ONLY on the server (Route Handlers). The browser never calls the
 * AI service directly — it goes through the Next.js BFF (`/app/api/*`), which
 * attaches the shared secret. Keep all AI-service fetches behind this module.
 */

const AI_SERVICE_URL = process.env.AI_SERVICE_URL ?? "http://localhost:8000";
const SHARED_SECRET = process.env.AI_SERVICE_SHARED_SECRET ?? "";

export interface ChatSource {
  type: string;
  title: string;
  snippet?: string;
}

export interface ChatResponse {
  reply: string;
  sources: ChatSource[];
  session_id: string | null;
  /** true when the AI service was unreachable and we returned a fallback. */
  degraded?: boolean;
}

export interface JDEvaluation {
  score: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  recommendation: string;
}

export interface CoverLetterResponse {
  letter: string;
}

export interface ResumeExperience {
  role: string;
  company: string;
  period: string;
  highlights: string[];
}

export interface ResumeProject {
  name: string;
  description: string;
}

export interface ResumeData {
  name: string;
  headline: string;
  summary: string;
  skills: string[];
  experience: ResumeExperience[];
  projects: ResumeProject[];
}

export interface AiFetchOptions {
  path: string;
  body: unknown;
  signal?: AbortSignal;
}

/**
 * POST JSON to the AI service with the internal auth header.
 * Throws on network error or non-2xx; callers decide how to degrade.
 */
export async function aiFetch<T>({ path, body, signal }: AiFetchOptions): Promise<T> {
  const res = await fetch(`${AI_SERVICE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-internal-secret": SHARED_SECRET,
    },
    body: JSON.stringify(body),
    signal,
    // AI responses are always dynamic; never cache.
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`AI service ${res.status}: ${detail}`);
  }

  return (await res.json()) as T;
}
