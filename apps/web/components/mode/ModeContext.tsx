"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Mode = "traditional" | "ai";

interface ModeContextValue {
  mode: Mode;
  setMode: (m: Mode) => void;
  toggle: () => void;
}

const ModeContext = createContext<ModeContextValue>({
  mode: "traditional",
  setMode: () => {},
  toggle: () => {},
});

const STORAGE_KEY = "rupakgpt-mode";

export function ModeProvider({ children }: { children: React.ReactNode }) {
  // Default is the traditional portfolio.
  const [mode, setMode] = useState<Mode>("traditional");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "ai" || saved === "traditional") setMode(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode);
  }, [mode]);

  return (
    <ModeContext.Provider
      value={{
        mode,
        setMode,
        toggle: () => setMode((m) => (m === "ai" ? "traditional" : "ai")),
      }}
    >
      {children}
    </ModeContext.Provider>
  );
}

export function useMode() {
  return useContext(ModeContext);
}
