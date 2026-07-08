"use client";

import { useState } from "react";

export function CoverLetter() {
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [letter, setLetter] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function generate() {
    const jdText = jd.trim();
    if (!jdText || loading) return;
    setLoading(true);
    setError(null);
    setLetter(null);
    try {
      const res = await fetch("/api/generate-cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jdText }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "Something went wrong.");
      else setLetter(data.letter);
    } catch {
      setError("Couldn't reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    if (!letter) return;
    await navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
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
            onClick={generate}
            disabled={loading || !jd.trim()}
            className="rounded-lg bg-emerald-500 px-5 py-2 text-sm font-medium text-black transition-opacity disabled:opacity-40"
          >
            {loading ? "Writing…" : "Generate cover letter"}
          </button>
        </div>
        {error && <p className="text-sm text-amber-300">{error}</p>}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        {!letter && !loading && (
          <p className="text-sm text-white/40">
            Paste a JD and generate a tailored cover letter, written as Rupak and grounded
            in his real experience.
          </p>
        )}
        {loading && <p className="text-sm text-white/40">Drafting a tailored letter…</p>}
        {letter && (
          <div className="space-y-3">
            <div className="flex justify-end">
              <button
                onClick={copy}
                className="rounded-md border border-white/15 px-3 py-1 text-xs text-white/70 transition-colors hover:border-emerald-400/60 hover:text-white"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/85">
              {letter}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
