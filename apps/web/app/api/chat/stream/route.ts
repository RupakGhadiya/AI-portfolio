import { NextRequest } from "next/server";
import { clientId, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const AI_SERVICE_URL = process.env.AI_SERVICE_URL ?? "http://localhost:8000";
const SHARED_SECRET = process.env.AI_SERVICE_SHARED_SECRET ?? "";
const MAX_MESSAGE_LENGTH = 4000;

interface ChatRequestBody {
  message?: string;
  sessionId?: string;
}

/** Emit a single SSE frame as a Uint8Array. */
function sse(payload: unknown): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(payload)}\n\n`);
}

/** A one-shot SSE stream used for degraded / rate-limited responses. */
function degradedStream(sessionId: string | null, text: string, status = 200): Response {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(sse({ type: "sources", sources: [] }));
      controller.enqueue(sse({ type: "delta", text, degraded: true }));
      controller.enqueue(sse({ type: "done", session_id: sessionId, degraded: true }));
      controller.close();
    },
  });
  return new Response(stream, {
    status,
    headers: { "content-type": "text/event-stream", "cache-control": "no-cache" },
  });
}

export async function POST(req: NextRequest) {
  const rl = await rateLimit(clientId(req));
  if (!rl.success) {
    return degradedStream(
      null,
      "You're sending messages a bit too fast. Please wait a moment and try again.",
      429,
    );
  }

  let body: ChatRequestBody;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const message = (body.message ?? "").trim();
  const sessionId = body.sessionId ?? null;
  if (!message) {
    return Response.json({ error: "message is required" }, { status: 400 });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return Response.json(
      { error: `message exceeds ${MAX_MESSAGE_LENGTH} characters` },
      { status: 413 },
    );
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${AI_SERVICE_URL}/ai/chat/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-secret": SHARED_SECRET,
      },
      body: JSON.stringify({ message, session_id: sessionId }),
      cache: "no-store",
    });
  } catch {
    return degradedStream(
      sessionId,
      "RupakGPT's AI service isn't reachable right now. Start it and try again.",
    );
  }

  if (!upstream.ok || !upstream.body) {
    return degradedStream(sessionId, "The AI service returned an error. Please try again.");
  }

  // Pipe the upstream SSE stream straight through to the browser.
  return new Response(upstream.body, {
    headers: {
      "content-type": "text/event-stream",
      "cache-control": "no-cache",
      connection: "keep-alive",
    },
  });
}
