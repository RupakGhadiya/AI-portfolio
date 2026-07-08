/**
 * Rate limiting for the chat endpoints.
 *
 * - If `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` are set, uses Upstash
 *   (durable, works across serverless instances — the right choice on Vercel).
 * - Otherwise falls back to a per-instance in-memory sliding window (fine for local
 *   dev / a single instance; not reliable across serverless invocations).
 *
 * Configure the window via `RATE_LIMIT_MAX` (default 20 requests / 60s per IP).
 */

import type { NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export interface RateResult {
  success: boolean;
  remaining: number;
  reset: number;
}

const WINDOW_MS = 60_000;
const MAX = Number(process.env.RATE_LIMIT_MAX ?? 20);

// --- Upstash (durable) ---
const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

const upstashLimiter =
  upstashUrl && upstashToken
    ? new Ratelimit({
        redis: new Redis({ url: upstashUrl, token: upstashToken }),
        limiter: Ratelimit.slidingWindow(MAX, "60 s"),
        prefix: "rupakgpt/chat",
        analytics: false,
      })
    : null;

// --- In-memory fallback ---
const memoryHits = new Map<string, number[]>();

function memoryLimit(id: string): RateResult {
  const now = Date.now();
  const recent = (memoryHits.get(id) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  memoryHits.set(id, recent);
  return {
    success: recent.length <= MAX,
    remaining: Math.max(0, MAX - recent.length),
    reset: now + WINDOW_MS,
  };
}

/** Best-effort client identifier from proxy headers (Vercel sets x-forwarded-for). */
export function clientId(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "anonymous";
}

export async function rateLimit(id: string): Promise<RateResult> {
  if (upstashLimiter) {
    const r = await upstashLimiter.limit(id);
    return { success: r.success, remaining: r.remaining, reset: r.reset };
  }
  return memoryLimit(id);
}
