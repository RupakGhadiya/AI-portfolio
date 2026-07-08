import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/5 py-8">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-2 px-4 text-center">
        <span className="inline-flex items-center gap-1.5 text-xs text-white/40">
          <Sparkles className="h-3.5 w-3.5 text-emerald-400/70" />
          RupakGPT — an AI-powered developer portfolio
        </span>
        <span className="text-xs text-white/25">Built with Next.js + FastAPI · OpenAI · Qdrant</span>
      </div>
    </footer>
  );
}
