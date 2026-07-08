import { NextRequest, NextResponse } from "next/server";
import { aiFetch, type ChatResponse } from "@/lib/ai-client";
import { clientId, rateLimit } from "@/lib/rate-limit";

// Runs on the Node runtime so we can reach the internal AI service.
export const runtime = "nodejs";
// Chat is always dynamic.
export const dynamic = "force-dynamic";

const MAX_MESSAGE_LENGTH = 4000;

interface ChatRequestBody {
  message?: string;
  sessionId?: string;
}

export async function POST(req: NextRequest) {
  const rl = await rateLimit(clientId(req));
  if (!rl.success) {
    return NextResponse.json(
      {
        reply: "You're sending messages a bit too fast. Please wait a moment and try again.",
        sources: [],
        session_id: null,
        degraded: true,
      },
      { status: 429 },
    );
  }

  let body: ChatRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const message = (body.message ?? "").trim();
  if (!message) {
    return NextResponse.json({ error: "message is required" }, { status: 400 });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { error: `message exceeds ${MAX_MESSAGE_LENGTH} characters` },
      { status: 413 },
    );
  }

  try {
    const data = await aiFetch<ChatResponse>({
      path: "/ai/chat",
      body: { message, session_id: body.sessionId ?? null },
    });
    return NextResponse.json(data);
  } catch {
    // Graceful degradation: keep the UI working even if the AI service is down.
    const fallback: ChatResponse = {
      reply:
        "RupakGPT's AI service isn't reachable right now. Start it locally with " +
        "`uvicorn app.main:app --reload` in apps/ai-service, or check AI_SERVICE_URL.",
      sources: [],
      session_id: body.sessionId ?? null,
      degraded: true,
    };
    return NextResponse.json(fallback, { status: 200 });
  }
}
