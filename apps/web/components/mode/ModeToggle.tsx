"use client";

import { motion } from "framer-motion";
import { LayoutGrid, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMode, type Mode } from "./ModeContext";

const OPTIONS: { key: Mode; label: string; icon: typeof LayoutGrid }[] = [
  { key: "traditional", label: "Portfolio", icon: LayoutGrid },
  { key: "ai", label: "AI Mode", icon: Sparkles },
];

export function ModeToggle({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const { mode, setMode } = useMode();

  const pad =
    size === "lg" ? "px-5 py-2.5 text-sm" : size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm";
  const icon = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div className="relative inline-flex rounded-full border border-white/10 bg-white/5 p-1 backdrop-blur-md">
      {OPTIONS.map((o) => {
        const active = mode === o.key;
        const Icon = o.icon;
        return (
          <button
            key={o.key}
            onClick={() => setMode(o.key)}
            className={cn(
              "relative z-10 flex items-center gap-1.5 rounded-full font-medium transition-colors",
              pad,
              active ? "text-black" : "text-white/60 hover:text-white",
            )}
          >
            {active && (
              <motion.span
                layoutId="mode-pill"
                className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 shadow-[0_0_20px_-4px_rgba(52,211,153,0.6)]"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <Icon className={icon} />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
