"use client";

import { motion } from "framer-motion";
import { FolderGit2, Code2, ExternalLink } from "lucide-react";
import { Section } from "./Section";
import { projects } from "@/content/portfolio";
import { fadeUp, stagger, viewportOnce } from "@/lib/motion";

export function Projects() {
  return (
    <Section id="projects" title="Featured Projects" icon={FolderGit2}>
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {projects.map((project) => (
          <motion.article
            key={project.slug}
            variants={fadeUp}
            whileHover={{ y: -6 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className="group flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-emerald-400/40"
          >
            <h3 className="font-semibold text-white group-hover:text-emerald-300">
              {project.title}
            </h3>
            <p className="mt-2 flex-1 text-sm text-white/60">{project.description}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-white/5 px-2 py-0.5 text-xs text-white/50"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-4 flex gap-4 text-sm">
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Demo
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  className="inline-flex items-center gap-1 text-white/60 hover:text-white"
                >
                  <Code2 className="h-3.5 w-3.5" /> GitHub
                </a>
              )}
            </div>
          </motion.article>
        ))}
      </motion.div>
    </Section>
  );
}
