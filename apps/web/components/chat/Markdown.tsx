"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renders assistant markdown (headings, bold, lists, code, links) with basic Tailwind styling. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: (props) => <p className="whitespace-pre-wrap" {...props} />,
          ul: (props) => <ul className="list-disc space-y-1 pl-5" {...props} />,
          ol: (props) => <ol className="list-decimal space-y-1 pl-5" {...props} />,
          strong: (props) => <strong className="font-semibold text-white" {...props} />,
          h1: (props) => <h3 className="mt-2 text-base font-semibold text-white" {...props} />,
          h2: (props) => <h3 className="mt-2 text-base font-semibold text-white" {...props} />,
          h3: (props) => <h3 className="mt-2 text-sm font-semibold text-white" {...props} />,
          code: (props) => (
            <code className="rounded bg-black/40 px-1 py-0.5 text-[0.85em]" {...props} />
          ),
          a: (props) => (
            <a className="text-emerald-400 underline" target="_blank" rel="noreferrer" {...props} />
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
