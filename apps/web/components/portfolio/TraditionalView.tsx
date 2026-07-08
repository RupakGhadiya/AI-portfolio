"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { About } from "./About";
import { Experience } from "./Experience";
import { Skills } from "./Skills";
import { Projects } from "./Projects";
import { TechStack } from "./TechStack";
import { useMode } from "@/components/mode/ModeContext";

export function TraditionalView() {
  const { setMode } = useMode();

  // When this view mounts (e.g. after switching from AI via a nav link),
  // honor a URL hash by scrolling to the section.
  useEffect(() => {
    if (window.location.hash) {
      const el = document.querySelector(window.location.hash);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 80);
    }
  }, []);

  return (
    <div className="pb-24">
      <About />
      <Experience />
      <Skills />
      <Projects />
      <TechStack />

      {/* CTA to switch into AI mode */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="gradient-border mt-8 flex flex-col items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center"
      >
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400/20 to-cyan-400/20 text-emerald-300">
          <Sparkles className="h-6 w-6" />
        </span>
        <h3 className="text-xl font-semibold">Prefer to just ask?</h3>
        <p className="max-w-md text-sm text-white/60">
          Switch to AI Mode and chat with my digital twin — ask about my experience, evaluate
          me against a job description, or generate a tailored resume.
        </p>
        <button
          onClick={() => setMode("ai")}
          className="rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 px-6 py-2.5 text-sm font-medium text-black shadow-[0_0_24px_-6px_rgba(52,211,153,0.6)] transition-transform hover:scale-[1.03]"
        >
          Try AI Mode
        </button>
      </motion.div>
    </div>
  );
}
