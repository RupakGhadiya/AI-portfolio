"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { fadeUp, stagger } from "@/lib/motion";
import { useMode } from "@/components/mode/ModeContext";
import { ModeToggle } from "@/components/mode/ModeToggle";

export function Hero() {
  const { mode } = useMode();

  return (
    <section className="relative mx-auto max-w-5xl px-4 pt-20 pb-10 text-center sm:pt-28">
      <motion.div initial="hidden" animate="show" variants={stagger}>
        <motion.span
          variants={fadeUp}
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300"
        >
          <Sparkles className="h-3.5 w-3.5" />
          You&apos;re interacting with Rupak&apos;s digital twin
        </motion.span>

        <motion.h1
          variants={fadeUp}
          className="mx-auto mt-6 max-w-3xl text-5xl font-bold tracking-tight sm:text-6xl"
        >
          Hi, I&apos;m <span className="gradient-text">Rupak</span>
        </motion.h1>

        {/* Subtitle swaps with mode */}
        <div className="mx-auto mt-4 flex min-h-[3.5rem] max-w-xl items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={mode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="text-white/60"
            >
              {mode === "ai"
                ? "Skip the scrolling — ask my AI anything about my work, or evaluate me for a role."
                : "A full-stack & AI engineer building modern, real-time, intelligent web products."}
            </motion.p>
          </AnimatePresence>
        </div>

        <motion.div variants={fadeUp} className="mt-8 flex flex-col items-center gap-3">
          <ModeToggle size="lg" />
          <span className="text-xs text-white/30">
            Switch anytime — a classic portfolio, or chat with the AI.
          </span>
        </motion.div>
      </motion.div>
    </section>
  );
}
