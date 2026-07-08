"use client";

import { motion } from "framer-motion";
import { Gauge } from "lucide-react";
import { Section } from "./Section";
import { skills } from "@/content/portfolio";
import { fadeUp, stagger, viewportOnce } from "@/lib/motion";

export function Skills() {
  return (
    <Section id="skills" title="Skills" icon={Gauge}>
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
      >
        {skills.map((group) => (
          <motion.div key={group.category} variants={fadeUp}>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-white/50">
              {group.category}
            </h3>
            <ul className="space-y-3">
              {group.skills.map((skill) => (
                <li key={skill.name}>
                  <div className="mb-1 flex items-baseline justify-between text-sm">
                    <span className="text-white/80">{skill.name}</span>
                    {skill.years != null && (
                      <span className="text-xs text-white/40">{skill.years}y</span>
                    )}
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.level * 10}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </motion.div>
    </Section>
  );
}
