"use client";

import { motion } from "framer-motion";
import { Layers } from "lucide-react";
import { Section } from "./Section";
import { techStack } from "@/content/portfolio";
import { fadeUp, stagger, viewportOnce } from "@/lib/motion";

export function TechStack() {
  return (
    <Section id="tech-stack" title="Tech Stack" icon={Layers}>
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {techStack.map((group) => (
          <motion.div key={group.category} variants={fadeUp}>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white/50">
              {group.category}
            </h3>
            <div className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <motion.span
                  key={item}
                  whileHover={{ y: -2 }}
                  className="rounded-md border border-white/10 bg-white/[0.02] px-2.5 py-1 text-xs text-white/70 transition-colors hover:border-emerald-400/40 hover:text-white"
                >
                  {item}
                </motion.span>
              ))}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </Section>
  );
}
