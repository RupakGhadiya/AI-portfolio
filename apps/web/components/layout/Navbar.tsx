"use client";

import Link from "next/link";
import { useMode } from "@/components/mode/ModeContext";
import { ModeToggle } from "@/components/mode/ModeToggle";

const SECTION_LINKS = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
];

export function Navbar() {
  const { setMode } = useMode();

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-black/30 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-mono text-lg font-semibold tracking-tight">
          Rupak<span className="gradient-text">GPT</span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">
          <ul className="hidden items-center gap-5 text-sm text-white/60 md:flex">
            {SECTION_LINKS.map((link) => (
              <li key={link.id}>
                {/* Ensure the traditional view is active, then jump to the section. */}
                <Link
                  href={`/#${link.id}`}
                  onClick={() => setMode("traditional")}
                  className="transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/playground" className="transition-colors hover:text-white">
                Playground
              </Link>
            </li>
          </ul>
          <ModeToggle size="sm" />
        </div>
      </nav>
    </header>
  );
}
