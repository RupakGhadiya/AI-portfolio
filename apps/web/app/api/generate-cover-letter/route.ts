import { NextRequest, NextResponse } from "next/server";
import { aiFetch, type CoverLetterResponse } from "@/lib/ai-client";
import { clientId, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_JD_LENGTH = 8000;

export async function POST(req: NextRequest) {
  const rl = await rateLimit(clientId(req));
  if (!rl.success) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429 },
    );
  }

  let body: { jdText?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const jdText = (body.jdText ?? "").trim();
  if (!jdText) {
    return NextResponse.json({ error: "jdText is required" }, { status: 400 });
  }
  if (jdText.length > MAX_JD_LENGTH) {
    return NextResponse.json(
      { error: `jdText exceeds ${MAX_JD_LENGTH} characters` },
      { status: 413 },
    );
  }

  try {
    const data = await aiFetch<CoverLetterResponse>({
      path: "/ai/generate-cover-letter",
      body: { jd_text: jdText },
    });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "The AI service isn't reachable right now. Please try again shortly." },
      { status: 502 },
    );
  }
}
