"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useMode } from "./ModeContext";

/**
 * Subtle, classic mode transition: a soft dark veil gently fades in and back out
 * while the content crossfades underneath. No colored panels, labels, or sweeps.
 */
export function ModeTransition() {
  const { mode } = useMode();
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const [active, setActive] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false; // don't animate on initial load
      return;
    }
    if (reduce) return;
    setRunKey((k) => k + 1);
    setActive(true);
    const t = setTimeout(() => setActive(false), 620);
    return () => clearTimeout(t);
  }, [mode, reduce]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key={runKey}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[60] bg-[#07090c]"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.85, 0.85, 0] }}
          transition={{ duration: 0.55, times: [0, 0.4, 0.55, 1], ease: "easeInOut" }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
        />
      )}
    </AnimatePresence>
  );
}
