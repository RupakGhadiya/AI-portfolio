/**
 * Single source of truth for the static portfolio sections.
 *
 * ⚠️ PLACEHOLDER CONTENT — replace with Rupak's real data.
 * This same data will later feed the RAG ingestion pipeline (see CLAUDE.md §7),
 * so keep it accurate once filled in.
 */

export interface AboutContent {
  headline: string;
  paragraphs: string[];
  currentFocus: string[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  summary: string;
}

export interface Skill {
  name: string;
  /** confidence 1–10 */
  level: number;
  years?: number;
}

export interface SkillGroup {
  category: string;
  skills: Skill[];
}

export interface Project {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  demoUrl?: string;
  repoUrl?: string;
}

export interface TechGroup {
  category: string;
  items: string[];
}

export const about: AboutContent = {
  headline: "Full-stack engineer building AI-powered, real-time web products.",
  paragraphs: [
    "I'm Rupak — a developer who enjoys turning ambiguous problems into shipped products. My work spans modern web frontends, backend APIs, and applied AI (RAG, agents, LLM orchestration).",
    "I care about clean architecture, fast iteration, and building things people actually use.",
  ],
  currentFocus: ["AI agents & RAG", "Next.js + TypeScript", "Systems that scale"],
};

export const experience: ExperienceItem[] = [
  {
    role: "Software Engineer",
    company: "Company Name",
    period: "2023 — Present",
    summary:
      "Placeholder: built and shipped user-facing features across the stack. Replace with a real, metric-backed summary.",
  },
  {
    role: "Software Developer",
    company: "Previous Company",
    period: "2021 — 2023",
    summary:
      "Placeholder: worked on backend services and integrations. Replace with real details.",
  },
];

export const skills: SkillGroup[] = [
  {
    category: "Frontend",
    skills: [
      { name: "React / Next.js", level: 9, years: 4 },
      { name: "TypeScript", level: 9, years: 4 },
      { name: "Tailwind CSS", level: 8, years: 3 },
    ],
  },
  {
    category: "Backend",
    skills: [
      { name: "Node.js", level: 8, years: 4 },
      { name: "Python / FastAPI", level: 8, years: 3 },
      { name: "PostgreSQL", level: 7, years: 3 },
    ],
  },
  {
    category: "AI / ML",
    skills: [
      { name: "LLM / RAG", level: 8, years: 2 },
      { name: "Vector DBs (Qdrant)", level: 7, years: 1 },
    ],
  },
];

export const projects: Project[] = [
  {
    slug: "rupakgpt",
    title: "RupakGPT",
    description:
      "This portfolio — an AI you can talk to, grounded (via RAG) in real projects and experience.",
    tags: ["Next.js", "FastAPI", "RAG", "Claude"],
    repoUrl: "#",
  },
  {
    slug: "project-two",
    title: "Project Two",
    description: "Placeholder project. Replace with a real case study.",
    tags: ["React", "Node.js"],
    demoUrl: "#",
    repoUrl: "#",
  },
  {
    slug: "project-three",
    title: "Project Three",
    description: "Placeholder project. Replace with a real case study.",
    tags: ["Python", "PostgreSQL"],
    repoUrl: "#",
  },
];

export const techStack: TechGroup[] = [
  { category: "Frontend", items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion"] },
  { category: "Backend", items: ["Node.js", "Python", "FastAPI", "REST"] },
  { category: "AI", items: ["Claude", "LangGraph", "Qdrant", "Embeddings"] },
  { category: "Data", items: ["PostgreSQL", "Prisma"] },
  { category: "DevOps", items: ["Vercel", "Docker", "GitHub Actions"] },
];
