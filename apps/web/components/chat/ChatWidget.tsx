"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Markdown } from "./Markdown";

interface Source {
  type: string;
  title: string;
  snippet?: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  degraded?: boolean;
  sources?: Source[];
}

const SUGGESTIONS = [
  "What is Rupak best at?",
  "Summarize Rupak in 30 seconds",
  "Can Rupak build a real-time chat app?",
];

function Sources({ sources }: { sources: Source[] }) {
  return (
    <div className="flex max-w-[85%] flex-wrap items-center gap-1.5">
      <span className="text-[10px] font-medium uppercase tracking-wide text-white/30">
        Sources
      </span>
      {sources.map((s, i) => (
        <span
          key={i}
          title={s.snippet}
          className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-white/50"
        >
          {s.title}
        </span>
      ))}
    </div>
  );
}

export function ChatWidget() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const sessionId = useRef<string>(
    typeof crypto !== "undefined" ? crypto.randomUUID() : "session",
  );
  const endRef = useRef<HTMLDivElement>(null);

  // Auto-scroll the messages area to the bottom as content streams in.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, loading]);

  /** Patch the last (streaming assistant) message in place. */
  function updateLast(patch: (m: Message) => Message) {
    setMessages((prev) => {
      const copy = prev.slice();
      copy[copy.length - 1] = patch(copy[copy.length - 1]);
      return copy;
    });
  }

  async function send(text: string) {
    const message = text.trim();
    if (!message || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: message },
      { role: "assistant", content: "" }, // streaming placeholder
    ]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, sessionId: sessionId.current }),
      });
      if (!res.body) throw new Error("no stream");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let sep: number;
        while ((sep = buffer.indexOf("\n\n")) !== -1) {
          const frame = buffer.slice(0, sep).trim();
          buffer = buffer.slice(sep + 2);
          if (!frame.startsWith("data:")) continue;

          const payload = JSON.parse(frame.slice(5).trim());
          if (payload.type === "sources") {
            updateLast((m) => ({ ...m, sources: payload.sources }));
          } else if (payload.type === "delta") {
            updateLast((m) => ({
              ...m,
              content: m.content + payload.text,
              degraded: payload.degraded ?? m.degraded,
            }));
          } else if (payload.type === "done") {
            updateLast((m) => ({ ...m, degraded: payload.degraded ?? m.degraded }));
          }
        }
      }
    } catch {
      updateLast((m) => ({
        ...m,
        content: m.content || "Something went wrong reaching the server.",
        degraded: true,
      }));
    } finally {
      setLoading(false);
    }
  }

  const lastIsStreaming =
    loading && messages.length > 0 && messages[messages.length - 1].role === "assistant";

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
      <div className="max-h-[26rem] min-h-[16rem] space-y-4 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-start gap-3 pt-4">
            <p className="text-sm text-white/50">
              Ask me anything about Rupak&apos;s work, projects, and experience.
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/70 transition-colors hover:border-emerald-400/60 hover:text-white"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => {
            const isLast = i === messages.length - 1;
            const streamingThis = lastIsStreaming && isLast;
            return (
              <div
                key={i}
                className={cn(
                  "flex flex-col gap-1.5",
                  m.role === "user" ? "items-end" : "items-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2 text-sm",
                    m.role === "user"
                      ? "whitespace-pre-wrap bg-emerald-500/90 text-black"
                      : m.degraded
                        ? "whitespace-pre-wrap bg-amber-500/10 text-amber-200"
                        : "bg-white/[0.06] text-white/90",
                  )}
                >
                  {m.role === "assistant" && !m.degraded ? (
                    m.content ? (
                      <Markdown>{m.content}</Markdown>
                    ) : streamingThis ? (
                      <span className="inline-flex gap-1 py-1">
                        <Dot /> <Dot delay="150ms" /> <Dot delay="300ms" />
                      </span>
                    ) : null
                  ) : (
                    m.content
                  )}
                  {streamingThis && m.content && (
                    <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-emerald-400/80" />
                  )}
                </div>
                {m.role === "assistant" && m.sources && m.sources.length > 0 && (
                  <Sources sources={m.sources} />
                )}
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-center gap-2 border-t border-white/10 p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Rupak…"
          maxLength={4000}
          className="flex-1 rounded-lg bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-white/30"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-black transition-opacity disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </div>
  );
}

function Dot({ delay = "0ms" }: { delay?: string }) {
  return (
    <span
      className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/40"
      style={{ animationDelay: delay }}
    />
  );
}
