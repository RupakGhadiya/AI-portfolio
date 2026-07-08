"use client";

import { useState } from "react";
import type { ResumeData } from "@/lib/ai-client";

export function ResumeGenerator() {
  const [focus, setFocus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resume, setResume] = useState<ResumeData | null>(null);

  async function generate() {
    if (loading) return;
    setLoading(true);
    setError(null);
    setResume(null);
    try {
      const res = await fetch("/api/generate-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focus: focus.trim() }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "Something went wrong.");
      else setResume(data as ResumeData);
    } catch {
      setError("Couldn't reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Controls (hidden when printing) */}
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          placeholder="Target role / focus (e.g. 'Frontend Engineer', 'AI/RAG')"
          maxLength={200}
          className="flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-white outline-none placeholder:text-white/30 focus:border-emerald-400/40"
        />
        <button
          onClick={generate}
          disabled={loading}
          className="rounded-lg bg-emerald-500 px-5 py-2 text-sm font-medium text-black transition-opacity disabled:opacity-40"
        >
          {loading ? "Building…" : "Generate resume"}
        </button>
        {resume && (
          <button
            onClick={() => window.print()}
            className="rounded-lg border border-white/15 px-5 py-2 text-sm text-white/80 transition-colors hover:border-emerald-400/60 hover:text-white"
          >
            Save as PDF
          </button>
        )}
      </div>
      {error && <p className="no-print text-sm text-amber-300">{error}</p>}
      {loading && (
        <p className="no-print text-sm text-white/40">
          Assembling a resume tailored to that focus…
        </p>
      )}

      {/* Resume sheet (the printable part) */}
      {resume && (
        <article className="resume-sheet rounded-2xl border border-white/10 bg-white/[0.03] p-8">
          <header className="border-b border-white/10 pb-4">
            <h2 className="text-2xl font-bold text-white">{resume.name}</h2>
            <p className="mt-1 text-emerald-400">{resume.headline}</p>
          </header>

          <section className="mt-5">
            <p className="text-sm leading-relaxed text-white/80">{resume.summary}</p>
          </section>

          {resume.skills.length > 0 && (
            <section className="mt-6">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/50">
                Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {resume.skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-white/10 px-2 py-0.5 text-xs text-white/70"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </section>
          )}

          {resume.experience.length > 0 && (
            <section className="mt-6">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/50">
                Experience
              </h3>
              <div className="space-y-4">
                {resume.experience.map((exp, i) => (
                  <div key={i}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <p className="font-semibold text-white">
                        {exp.role} · <span className="text-white/70">{exp.company}</span>
                      </p>
                      <span className="text-xs text-white/40">{exp.period}</span>
                    </div>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-white/70">
                      {exp.highlights.map((h, j) => (
                        <li key={j}>{h}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {resume.projects.length > 0 && (
            <section className="mt-6">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/50">
                Projects
              </h3>
              <div className="space-y-2">
                {resume.projects.map((p, i) => (
                  <div key={i}>
                    <p className="text-sm font-semibold text-white">{p.name}</p>
                    <p className="text-sm text-white/70">{p.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>
      )}
    </div>
  );
}
