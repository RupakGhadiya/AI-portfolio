import type { Metadata } from "next";
import { RecruiterMode } from "@/components/playground/RecruiterMode";

export const metadata: Metadata = {
  title: "Recruiter Mode",
  description:
    "Paste a job description and see how well Rupak fits — match score, strengths, gaps, and a recommendation, grounded in real experience.",
};

export default function RecruiterModePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Recruiter <span className="text-emerald-400">Mode</span>
        </h1>
        <p className="mt-2 max-w-2xl text-white/60">
          Paste a job description. RupakGPT evaluates the fit against Rupak&apos;s real
          resume, projects, and skills — and is honest about gaps.
        </p>
      </div>
      <RecruiterMode />
    </div>
  );
}
