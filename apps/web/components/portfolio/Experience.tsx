"use client";

import { motion } from "framer-motion";
import { Briefcase } from "lucide-react";
import { Section } from "./Section";
import { experience } from "@/content/portfolio";
import { fadeUp, stagger, viewportOnce } from "@/lib/motion";

export function Experience() {
  return (
    <Section id="experience" title="Experience" icon={Briefcase}>
      <motion.ol
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="relative max-w-2xl space-y-8 border-l border-white/10 pl-6"
      >
        {experience.map((item, i) => (
          <motion.li key={i} variants={fadeUp} className="relative">
            <span className="absolute -left-[1.72rem] top-1.5 h-2.5 w-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <h3 className="font-semibold text-white">
                {item.role} · <span className="text-white/70">{item.company}</span>
              </h3>
              <span className="text-xs text-white/40">{item.period}</span>
            </div>
            <p className="mt-1 text-sm text-white/60">{item.summary}</p>
          </motion.li>
        ))}
      </motion.ol>
    </Section>
  );
}
