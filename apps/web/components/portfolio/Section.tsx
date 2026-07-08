"use client";

import type { ComponentType, ReactNode } from "react";
import { motion } from "framer-motion";
import { viewportOnce } from "@/lib/motion";

interface SectionProps {
  id: string;
  title: string;
  icon?: ComponentType<{ className?: string }>;
  children: ReactNode;
}

/** Animated section: reveals on scroll, with a gradient icon chip beside the title. */
export function Section({ id, title, icon: Icon, children }: SectionProps) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="scroll-mt-24 py-14"
    >
      <div className="mb-8 flex items-center gap-3">
        {Icon && (
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400/20 to-cyan-400/20 text-emerald-300 ring-1 ring-white/10">
            <Icon className="h-5 w-5" />
          </span>
        )}
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
      </div>
      {children}
    </motion.section>
  );
}
