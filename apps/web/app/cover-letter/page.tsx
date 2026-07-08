import type { Metadata } from "next";
import { CoverLetter } from "@/components/playground/CoverLetter";

export const metadata: Metadata = {
  title: "Cover Letter Generator",
  description:
    "Generate a tailored cover letter for any job description, written as Rupak and grounded in his real experience.",
};

export default function CoverLetterPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Cover Letter <span className="text-emerald-400">Generator</span>
        </h1>
        <p className="mt-2 max-w-2xl text-white/60">
          Paste a job description and get a tailored cover letter, written in Rupak&apos;s
          voice and grounded only in his real experience.
        </p>
      </div>
      <CoverLetter />
    </div>
  );
}
