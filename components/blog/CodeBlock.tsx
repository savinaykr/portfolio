"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";

function extractCodeText(node: React.ReactNode): { text: string; language: string } {
  let language = "code";
  if (React.isValidElement<{ className?: string; children?: React.ReactNode }>(node)) {
    const cls = node.props.className || "";
    const langMatch = /language-([a-zA-Z0-9_-]+)/.exec(cls);
    if (langMatch) language = langMatch[1];
  }

  const flatten = (n: React.ReactNode): string => {
    if (typeof n === "string" || typeof n === "number") return String(n);
    if (Array.isArray(n)) return n.map(flatten).join("");
    if (React.isValidElement<{ children?: React.ReactNode }>(n)) {
      return flatten(n.props.children);
    }
    return "";
  };

  return { text: flatten(node).replace(/\n$/, ""), language };
}

export function CodeBlock({
  children,
  ...props
}: React.HTMLAttributes<HTMLPreElement>) {
  const [copied, setCopied] = React.useState(false);
  const { text, language } = extractCodeText(children);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Clipboard API unavailable in non-secure contexts */
    }
  }

  return (
    <div className="group relative my-4 border border-[#334155] bg-[#0f172a]">
      <div className="flex items-center justify-between border-b border-[#334155] bg-[#1e293b]/70 px-3 py-1.5 text-xs font-mono text-[#cbd5e1]">
        <span>{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code"
          className="inline-flex cursor-pointer items-center gap-1 px-1.5 py-0.5 text-[#cbd5e1] transition-colors hover:text-[#ffe100]"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-emerald-400" aria-hidden />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5" aria-hidden />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre
        className="!my-0 !border-0 !bg-transparent overflow-x-auto p-4 text-sm font-mono text-[#e2e8f0] leading-6"
        {...props}
      >
        {children}
      </pre>
    </div>
  );
}
