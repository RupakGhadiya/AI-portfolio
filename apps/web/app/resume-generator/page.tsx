import type { Metadata } from "next";
import { ResumeGenerator } from "@/components/playground/ResumeGenerator";

export const metadata: Metadata = {
  title: "Resume Generator",
  description:
    "Generate a role-focused resume for Rupak from his real experience, then save it as a PDF.",
};

export default function ResumeGeneratorPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="no-print mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Resume <span className="text-emerald-400">Generator</span>
        </h1>
        <p className="mt-2 max-w-2xl text-white/60">
          Enter a target role and generate a tailored resume from Rupak&apos;s real
          experience — then save it as a PDF.
        </p>
      </div>
      <ResumeGenerator />
    </div>
  );
}
