import { NextRequest, NextResponse } from "next/server";
import { aiFetch, type JDEvaluation } from "@/lib/ai-client";
import { clientId, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_JD_LENGTH = 8000;

interface EvaluateBody {
  jdText?: string;
}

export async function POST(req: NextRequest) {
  const rl = await rateLimit(clientId(req));
  if (!rl.success) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429 },
    );
  }

  let body: EvaluateBody;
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
    const data = await aiFetch<JDEvaluation>({
      path: "/ai/evaluate-jd",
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
