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

/** The code of the dashboard. A line and the card it draws light up together. */
export function Source({
  lines,
  picked,
  hot,
  fresh,
  onHot,
  onPick,
  className,
}: {
  lines: Line[];
  picked: string | null;
  hot: string | null;
  /** The card that was added last. Its lines are written while you watch. */
  fresh: string | null;
  onHot: (id: string | null) => void;
  onPick: (id: string) => void;
  className?: string;
}) {
  const box = React.useRef<HTMLPreElement>(null);
  React.useEffect(() => {
    if (!picked) return;
    // The last block of a card is its place on the page, after the data at the top.
    const all = box.current!.querySelectorAll<HTMLElement>(`[data-line="${picked}"]`);
    let first = all[all.length - 1];
    while (first?.previousElementSibling?.getAttribute("data-line") === picked)
      first = first.previousElementSibling as HTMLElement;
    if (first) box.current!.scrollTo({ top: first.offsetTop - 56, behavior: "smooth" });
  }, [picked]);
  let written = 0;
  return (
    <pre
      ref={box}
      tabIndex={0}
      aria-label="Code of this dashboard"
      className={cn(
        "relative overflow-auto py-3 font-mono text-[12.5px] leading-[1.65]",
        className,
      )}
    >
      <code className="block w-max min-w-full">
        {lines.map(({ text, tile }, i) => (
          <span
            key={i}
            data-line={tile}
            onPointerEnter={tile ? () => onHot(tile) : undefined}
            onPointerLeave={tile ? () => onHot(null) : undefined}
            onClick={tile ? () => onPick(tile) : undefined}
            className={cn(
              "block border-l-2 border-transparent pr-6",
              tile && "cursor-pointer",
              tile && tile === hot && "bg-primary/6",
              tile && tile === picked && "border-primary bg-primary/8",
              tile && tile === fresh && "animate-write",
            )}
            style={
              tile && tile === fresh
                ? { animationDelay: `${Math.min(written++, 60) * 22}ms` }
                : undefined
            }
          >
            <span className="text-muted-foreground/60 mr-4 inline-block w-10 text-right select-none">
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
