import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI Playground",
  description:
    "Explore RupakGPT's AI features: chat, recruiter fit analysis, cover letters, and resume generation.",
};

const FEATURES = [
  {
    href: "/#chat",
    emoji: "💬",
    title: "Ask Anything",
    description: "Chat with RupakGPT about Rupak's work, projects, and skills.",
  },
  {
    href: "/recruiter-mode",
    emoji: "🎯",
    title: "Recruiter Mode",
    description: "Paste a JD → match score, strengths, gaps, and a recommendation.",
  },
  {
    href: "/cover-letter",
    emoji: "✍️",
    title: "Cover Letter",
    description: "Generate a tailored cover letter for any role, in Rupak's voice.",
  },
  {
    href: "/resume-generator",
    emoji: "📄",
    title: "Resume Generator",
    description: "Build a role-focused resume from real experience and save as PDF.",
  },
];

export default function PlaygroundPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          AI <span className="text-emerald-400">Playground</span>
        </h1>
        <p className="mt-2 max-w-2xl text-white/60">
          Every feature is grounded in Rupak&apos;s real experience — no general knowledge,
          no made-up facts.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {FEATURES.map((f) => (
          <Link
            key={f.href}
            href={f.href}
            className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-emerald-400/40"
          >
            <div className="text-2xl">{f.emoji}</div>
            <h2 className="mt-3 font-semibold text-white group-hover:text-emerald-300">
              {f.title}
            </h2>
            <p className="mt-1 text-sm text-white/60">{f.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
