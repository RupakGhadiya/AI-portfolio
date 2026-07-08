"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMode } from "@/components/mode/ModeContext";
import { Hero } from "./Hero";
import { TraditionalView } from "./TraditionalView";
import { AIView } from "./AIView";

export function PortfolioModes() {
  const { mode } = useMode();

  return (
    <div className="mx-auto max-w-5xl px-4">
      <Hero />
      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: "easeInOut" }}
        >
          {mode === "ai" ? <AIView /> : <TraditionalView />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
