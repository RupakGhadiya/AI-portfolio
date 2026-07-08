"use client";

import { motion } from "framer-motion";
import { User } from "lucide-react";
import { Section } from "./Section";
import { about } from "@/content/portfolio";
import { fadeUp, stagger, viewportOnce } from "@/lib/motion";

export function About() {
  return (
    <Section id="about" title="About" icon={User}>
      <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={viewportOnce}>
        <motion.p variants={fadeUp} className="mb-6 max-w-2xl text-lg text-white/80">
          {about.headline}
        </motion.p>
        <div className="max-w-2xl space-y-4 text-white/60">
          {about.paragraphs.map((p, i) => (
            <motion.p key={i} variants={fadeUp}>
              {p}
            </motion.p>
          ))}
        </div>
        <motion.div variants={fadeUp} className="mt-6 flex flex-wrap gap-2">
          {about.currentFocus.map((f) => (
            <span
              key={f}
              className="rounded-full border border-white/15 bg-white/[0.03] px-3 py-1 text-xs text-white/70"
            >
              {f}
            </span>
          ))}
        </motion.div>
      </motion.div>
    </Section>
  );
}
