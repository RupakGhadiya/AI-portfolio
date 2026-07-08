"use client";

import { useState } from "react";
import type { JDEvaluation } from "@/lib/ai-client";

function scoreColor(score: number): string {
  if (score >= 75) return "#34d399"; // emerald
  if (score >= 50) return "#fbbf24"; // amber
  return "#f87171"; // red
}

function ScoreRing({ score }: { score: number }) {
  const r = 42;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.max(0, Math.min(100, score)) / 100);
  return (
    <svg width="110" height="110" viewBox="0 0 110 110" className="shrink-0">
      <circle cx="55" cy="55" r={r} stroke="rgba(255,255,255,0.1)" strokeWidth="8" fill="none" />
      <circle
        cx="55"
        cy="55"
        r={r}
        stroke={scoreColor(score)}
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        transform="rotate(-90 55 55)"
      />
      <text x="55" y="52" textAnchor="middle" className="fill-white text-2xl font-bold">
        {score}
      </text>
      <text x="55" y="70" textAnchor="middle" className="fill-white/40 text-[10px]">
        / 100
      </text>
    </svg>
  );
}

function List({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "good" | "gap";
}) {
  if (items.length === 0) return null;
  const mark = tone === "good" ? "✓" : "•";
  const markColor = tone === "good" ? "text-emerald-400" : "text-amber-400";
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-white">{title}</h3>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm text-white/70">
            <span className={markColor}>{mark}</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RecruiterMode() {
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<JDEvaluation | null>(null);

  async function evaluate() {
    const jdText = jd.trim();
    if (!jdText || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/evaluate-jd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jdText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
      } else {
        setResult(data as JDEvaluation);
      }
    } catch {
      setError("Couldn't reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Input */}
      <div className="flex flex-col gap-3">
        <textarea
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          placeholder="Paste a job description here…"
          maxLength={8000}
          rows={14}
          className="w-full resize-y rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-white/90 outline-none placeholder:text-white/30 focus:border-emerald-400/40"
        />
        <div className="flex items-center justify-between">
          <span className="text-xs text-white/30">{jd.length}/8000</span>
          <button
            onClick={evaluate}
            disabled={loading || !jd.trim()}
            className="rounded-lg bg-emerald-500 px-5 py-2 text-sm font-medium text-black transition-opacity disabled:opacity-40"
          >
            {loading ? "Evaluating…" : "Evaluate fit"}
          </button>
        </div>
        {error && <p className="text-sm text-amber-300">{error}</p>}
      </div>

      {/* Results */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        {!result && !loading && (
          <p className="text-sm text-white/40">
            Paste a JD and click <span className="text-white/70">Evaluate fit</span> to see a
            match score, strengths, and gaps — grounded in Rupak&apos;s real experience.
          </p>
        )}
        {loading && <p className="text-sm text-white/40">Analyzing the role against Rupak&apos;s profile…</p>}
        {result && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <ScoreRing score={result.score} />
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-white/50">
                  Match score
                </h2>
                <p className="mt-1 text-sm text-white/80">{result.summary}</p>
              </div>
            </div>
            <List title="Strengths" items={result.strengths} tone="good" />
            <List title="Gaps" items={result.gaps} tone="gap" />
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4">
              <h3 className="mb-1 text-sm font-semibold text-emerald-300">Recommendation</h3>
              <p className="text-sm text-white/80">{result.recommendation}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
