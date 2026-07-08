import { NextRequest, NextResponse } from "next/server";
import { aiFetch, type ResumeData } from "@/lib/ai-client";
import { clientId, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FOCUS_LENGTH = 200;

export async function POST(req: NextRequest) {
  const rl = await rateLimit(clientId(req));
  if (!rl.success) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429 },
    );
  }

  let body: { focus?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const focus = (body.focus ?? "").trim().slice(0, MAX_FOCUS_LENGTH);

  try {
    const data = await aiFetch<ResumeData>({
      path: "/ai/generate-resume",
      body: { focus },
    });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "The AI service isn't reachable right now. Please try again shortly." },
      { status: 502 },
    );
  }
}
