"use client";

import * as React from "react";
import type { Line } from "@/lib/playground";
import { cn } from "@/lib/utils";

const token =
  /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(import|from|const|export|default|function|return|type|true|false)\b|(<\/?[A-Z][\w.]*|<\/?[a-z]\w*(?=[ >])|\/>)|(?<![\w-])(-?\d[\d.]*)\b|([A-Za-z-]+)(?==[{"])/g;
const paint = ["code-text", "code-word", "code-tag", "code-number", "code-name"];

/** Enough colour for code that this page writes itself. */
function Paint({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const m of text.matchAll(token)) {
    if (m.index > at) out.push(text.slice(at, m.index));
    const kind = m.slice(1).findIndex(g => g !== undefined);
    out.push(
      <span key={m.index} className={paint[kind]}>
        {m[0]}
      </span>,
    );
    at = m.index + m[0].length;
  }
  return [...out, text.slice(at)];
}
const Painted = React.memo(Paint);

/** The code of the dashboard. The lines of the picked card are marked, and a line picks its card. */
export function Source({
  lines,
  picked,
  onPick,
  className,
}: {
  lines: Line[];
  picked: string | null;
  onPick: (id: string) => void;
  className?: string;
}) {
  const box = React.useRef<HTMLPreElement>(null);
  React.useEffect(() => {
    if (!picked || !lines.length) return;
    // The last block of a card is its place on the page, after the data at the top.
    const all = box.current!.querySelectorAll<HTMLElement>(`[data-line="${picked}"]`);
    let first = all[all.length - 1];
    while (first?.previousElementSibling?.getAttribute("data-line") === picked)
      first = first.previousElementSibling as HTMLElement;
    if (first) box.current!.scrollTo({ top: first.offsetTop - 56 });
  }, [picked, lines]);
  return (
    <pre
      ref={box}
      tabIndex={0}
      aria-label="Code of this dashboard"
      className={cn("overflow-auto py-3 font-mono text-xs leading-[1.65]", className)}
    >
      <code className="block w-max min-w-full">
        {lines.map(({ text, tile }, i) => (
          <span
            key={i}
            data-line={tile}
            onClick={tile ? () => onPick(tile) : undefined}
            className={cn(
              "block border-l-2 border-transparent pr-6",
              tile && "hover:bg-primary/6 cursor-pointer",
              tile && tile === picked && "border-primary bg-primary/8",
            )}
          >
            <span className="text-muted-foreground mr-4 inline-block w-10 text-right select-none">
              {i + 1}
            </span>
            <Painted text={text} />
            {"\n"}
          </span>
        ))}
      </code>
    </pre>
  );
}
