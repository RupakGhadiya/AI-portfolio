"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Target, FileText, ScrollText, ArrowRight } from "lucide-react";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { fadeUp, stagger, viewportOnce } from "@/lib/motion";

const FEATURES = [
  {
    href: "/recruiter-mode",
    icon: Target,
    title: "Recruiter Mode",
    description: "Paste a JD → match score, strengths & gaps.",
  },
  {
    href: "/cover-letter",
    icon: FileText,
    title: "Cover Letter",
    description: "A tailored cover letter in Rupak's voice.",
  },
  {
    href: "/resume-generator",
    icon: ScrollText,
    title: "Resume Generator",
    description: "A role-focused resume, saved as PDF.",
  },
];

export function AIView() {
  return (
    <div id="chat" className="scroll-mt-24 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="gradient-border rounded-3xl"
      >
        <ChatWidget />
      </motion.div>

      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="mt-8"
      >
        <motion.h2 variants={fadeUp} className="mb-4 text-sm font-semibold uppercase tracking-wide text-white/40">
          Or try a focused tool
        </motion.h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <motion.div key={f.href} variants={fadeUp} whileHover={{ y: -4 }}>
                <Link
                  href={f.href}
                  className="group flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-emerald-400/40"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-400/20 to-cyan-400/20 text-emerald-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3 font-semibold text-white group-hover:text-emerald-300">
                    {f.title}
                  </h3>
                  <p className="mt-1 flex-1 text-sm text-white/60">{f.description}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                    Open <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
