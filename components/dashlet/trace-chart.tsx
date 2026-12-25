"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { BotIcon, ChatIcon, ChevronRightIcon, CodeIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { number, percent, sum, ticks } from "@/lib/dashlet";
import { Button } from "@/components/dashlet/button";
import { ChartView, Legend, Tip, useTip, useWidth } from "@/components/dashlet/chart";

export interface Span {
  id: string;
  label: string;
  /** Sets the icon: an agent, a call to a model or a call to a tool. */
  kind: "agent" | "model" | "tool";
  /** Milliseconds since the request came in. */
  start: number;
  end: number;
  /** Leave it out for spans with children: theirs are added up. */
  tokens?: number;
  children?: Span[];
}

export interface TraceChartProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  /** The whole request, with everything it called inside. */
  root: Span;
  className?: string;
}

const icons = { agent: BotIcon, model: ChatIcon, tool: CodeIcon };
const strong = "var(--chart-1)";
const faint = "color-mix(in oklab, var(--chart-1) 34%, var(--card))";

const time = (ms: number) => (ms < 1000 ? `${number(ms)} ms` : `${number(ms / 1000, 2)} s`);
const took = (s: Span) => s.end - s.start;
const tokensOf = (s: Span): number => (s.tokens ?? 0) + sum((s.children ?? []).map(tokensOf));
const flat = (s: Span, depth = 0): { span: Span; depth: number }[] => [
  { span: s, depth },
  ...(s.children ?? []).flatMap(c => flat(c, depth + 1)),
];
/** From the root down, always into the child that took longest. */
const slowest = (s: Span): Span[] => [
  s,
  ...(s.children?.length ? slowest(s.children.reduce((a, b) => (took(b) > took(a) ? b : a))) : []),
];

/** Where the time of one request went: every step on a time axis, nested, with the slowest path in full colour. */
export function TraceChart({ label, root, className }: TraceChartProps) {
  const [closed, setClosed] = React.useState<ReadonlySet<string>>(new Set());
  const [ref, width] = useWidth(720);
  const [tip, bind] = useTip();
  const total = took(root);
  const all = flat(root);
  const path = new Set(slowest(root).map(s => s.id));
  const parents = all.filter(({ span, depth }) => depth > 0 && span.children?.length);
  const folded = parents.length > 0 && parents.every(({ span }) => closed.has(span.id));

  const toggle = (id: string) => {
    const next = new Set(closed);
    if (!next.delete(id)) next.add(id);
    setClosed(next);
  };
  const visible = (s: Span, depth = 0): typeof all => [
    { span: s, depth },
    ...(closed.has(s.id) ? [] : (s.children ?? []).flatMap(c => visible(c, depth + 1))),
  ];
  const at = (ms: number) => `${Math.round(((ms - root.start) / total) * 1e4) / 100}%`;
  const marks = ticks(0, total, 4).filter(t => t < total);
  const grid = marks
    .map(m => `linear-gradient(var(--border) 0 0) ${at(m + root.start)} 0 / 1px 100% no-repeat`)
    .join();
  const row =
    "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 @lg:grid-cols-[minmax(0,13rem)_minmax(0,1fr)_3.5rem_3.5rem]";
  const track = "col-span-2 @lg:col-span-1 @lg:col-start-2 @lg:row-start-1";
  const figure = "font-figure text-right text-xs";

  return (
    <ChartView
      label={label}
      className={className}
      columns={["Step", "Starts", "Takes", "Tokens"]}
      rows={all.map(({ span, depth }) => [
        "\u2003".repeat(depth) + span.label,
        time(span.start - root.start),
        time(took(span)),
        tokensOf(span) ? number(tokensOf(span)) : "–",
      ])}
    >
      <div className="@container text-[13px]">
        <div className="mb-2 flex min-h-7 items-center justify-between gap-3">
          <Legend
            items={[
              { label: "Slowest path", color: strong },
              { label: "Other steps", color: faint },
            ]}
          />
          {parents.length > 0 && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setClosed(new Set(folded ? [] : parents.map(p => p.span.id)))}
            >
              {folded ? "Open all" : "Close all"}
            </Button>
          )}
        </div>
        <div ref={ref} data-tip className="relative">
          <div className={cn(row, "text-muted-foreground h-6 text-[11px]")} aria-hidden>
            <span className="@max-lg:hidden">Step</span>
            <span className={cn(track, "font-figure relative h-4")}>
              {marks.map(m => (
                <span
                  key={m}
                  className={cn("absolute top-0", m > 0 && "-translate-x-1/2")}
                  style={{ left: at(m + root.start) }}
                >
                  {m ? time(m).replace(/\.?0+ s$/, " s") : "0"}
                </span>
              ))}
            </span>
            <span className={cn(figure, "text-[11px] @max-lg:hidden")}>Time</span>
            <span className={cn(figure, "text-[11px] @max-lg:hidden")}>Tokens</span>
          </div>
          <ul className="border-t">
            {visible(root).map(({ span, depth }) => {
              const branch = !!span.children?.length;
              const open = branch && !closed.has(span.id);
              const slow = path.has(span.id);
              const tokens = tokensOf(span);
              return (
                <li
                  key={span.id}
                  {...bind(span.label, [
                    { label: `from ${time(span.start - root.start)}`, value: time(took(span)) },
                    { label: "of the request", value: percent((took(span) / total) * 100) },
                    ...(tokens ? [{ label: "tokens", value: number(tokens) }] : []),
                  ])}
                  className={cn(row, "hover:bg-muted/60 @max-lg:py-1.5")}
                >
                  <span
                    className="flex min-w-0 items-center gap-1.5 @lg:h-8"
                    style={{ paddingLeft: depth * 16 }}
                  >
                    {branch && depth > 0 ? (
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-label={`Steps of ${span.label}`}
                        onClick={() => toggle(span.id)}
                        className="text-muted-foreground hover:bg-foreground/8 hover:text-foreground -mx-0.5 grid size-5 shrink-0 place-items-center rounded-xs"
                      >
                        <PikaIcon
                          icon={ChevronRightIcon}
                          size={14}
                          className={cn("transition-transform", open && "rotate-90")}
                          aria-hidden
                        />
                      </button>
                    ) : (
                      depth > 0 && <span className="w-4 shrink-0" />
                    )}
                    <PikaIcon
                      icon={icons[span.kind]}
                      size={14}
                      className="text-muted-foreground shrink-0"
                      aria-hidden
                    />
                    <span className={cn("truncate", slow && "font-medium")}>{span.label}</span>
                    {slow && <span className="sr-only">, on the slowest path</span>}
                  </span>
                  {/* Narrow, every bar lies in a trough of its own instead of on grid lines. */}
                  <span
                    className={cn(
                      track,
                      "@max-lg:bg-muted relative h-3 rounded-xs @lg:h-8 @lg:[background:var(--grid)]",
                    )}
                    style={{ "--grid": grid } as React.CSSProperties}
                    aria-hidden
                  >
                    <span
                      className={cn(
                        "absolute top-1/2 min-w-0.5 -translate-y-1/2 rounded-xs transition-[height]",
                        open ? "h-1" : "h-3",
                      )}
                      style={{
                        left: at(span.start),
                        width: at(took(span) + root.start),
                        background: slow ? strong : faint,
                      }}
                    />
                  </span>
                  <span className={cn(figure, "@max-lg:col-start-2 @max-lg:row-start-1")}>
                    {time(took(span))}
                  </span>
                  <span className={cn(figure, "text-muted-foreground @max-lg:hidden")}>
                    {tokens ? number(tokens) : "–"}
                  </span>
                </li>
              );
            })}
          </ul>
          <Tip tip={tip} width={width} />
        </div>
      </div>
    </ChartView>
  );
}
