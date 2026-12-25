"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ChevronDownIcon,
  CopyCopiedIcon,
  CopyIcon,
  DatabaseIcon,
  PinIcon,
  PinSolidIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { number } from "@/lib/dashlet";
import { Button } from "@/components/dashlet/button";
import { Skeleton } from "@/components/dashlet/skeleton";

export interface AnswerCardProps extends React.ComponentProps<"section"> {
  /** What was asked, in the words of the person. */
  question: string;
  /** The finding, in one sentence. */
  answer: string;
  /** The tables or files the answer was computed from. */
  sources: {
    name: string;
    rows: number;
    /** When the data was last loaded, such as "today, 06:00". */
    updated: string;
  }[];
  /** How the answer was worked out, in plain words. */
  method: React.ReactNode;
  /** The query behind the answer. */
  query?: string;
  /** Questions that make sense next. */
  followUps?: string[];
  /** Called with the follow-up question that was picked. */
  onAsk?: (question: string) => void;
  /** The answer is on a dashboard already. */
  pinned?: boolean;
  /** Shows a button that puts the answer on a dashboard, or takes it off again. */
  onPin?: () => void;
  /** Shows placeholders while the answer is worked out. */
  loading?: boolean;
  /** A figure or a chart that shows the finding. */
  children?: React.ReactNode;
}

/** A question in plain words and its answer: the finding, a chart, the data it came from and how it was worked out. */
export function AnswerCard({
  question,
  answer,
  sources,
  method,
  query,
  followUps = [],
  onAsk,
  pinned = false,
  onPin,
  loading = false,
  className,
  children,
  ...props
}: AnswerCardProps) {
  const [copied, setCopied] = React.useState(false);
  const id = React.useId();
  const from = sources
    .map(s => `${s.name} (${number(s.rows)} rows, updated ${s.updated})`)
    .join(", ");
  const copy = async () => {
    await navigator.clipboard.writeText(`${question}\n${answer}\nSource: ${from}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      aria-labelledby={id}
      aria-busy={loading}
      className={cn(
        "bg-tray ring-foreground/6 @container min-w-0 rounded-xl p-1.5 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      <header className="flex min-h-9 items-center gap-1 pr-0.5 pb-1.5 pl-2.5">
        <h3 id={id} className="mr-auto py-1 font-medium text-pretty">
          {question}
        </h3>
        {onPin && (
          <Button
            size="sm"
            variant="ghost"
            aria-pressed={pinned}
            disabled={loading}
            onClick={onPin}
            className={cn(pinned && "text-primary-text")}
          >
            <PikaIcon icon={pinned ? PinSolidIcon : PinIcon} aria-hidden />
            <span className="@max-md:sr-only">{pinned ? "Pinned" : "Pin to dashboard"}</span>
          </Button>
        )}
        <Button size="sm" variant="ghost" disabled={loading} onClick={copy}>
          <PikaIcon icon={copied ? CopyCopiedIcon : CopyIcon} aria-hidden />
          <span className="@max-md:sr-only" aria-live="polite">
            {copied ? "Copied" : "Copy"}
          </span>
        </Button>
      </header>
      <div className="bg-card shadow-raised rounded-lg">
        {loading ? (
          <div role="status">
            <span className="sr-only">Working out the answer</span>
            <div className="space-y-4 p-4">
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-52 opacity-50" />
            </div>
            <div className="space-y-1.5 border-t px-4 pt-3 pb-12">
              <Skeleton className="w-3/5" />
              <Skeleton className="w-1/2" />
            </div>
          </div>
        ) : (
          <>
            <div className="p-4">
              <p className="text-base leading-snug font-medium text-pretty">{answer}</p>
              {children && <div className="mt-4">{children}</div>}
            </div>
            <dl className="text-muted-foreground grid grid-cols-[minmax(0,auto)_auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 border-t px-4 py-3 text-xs">
              {sources.map(s => (
                <React.Fragment key={s.name}>
                  <dt className="text-foreground flex items-center gap-2">
                    <PikaIcon
                      icon={DatabaseIcon}
                      size={14}
                      className="text-muted-foreground shrink-0"
                      aria-label="Source"
                    />
                    <span className="truncate">{s.name}</span>
                  </dt>
                  <dd className="font-figure text-right whitespace-nowrap">
                    {number(s.rows)} rows
                  </dd>
                  <dd className="font-figure truncate">
                    <span className="@max-sm:sr-only">updated </span>
                    {s.updated}
                  </dd>
                </React.Fragment>
              ))}
            </dl>
            <details className="group border-t">
              <summary className="hover:bg-muted/70 flex list-none items-center justify-between rounded-b-lg px-4 py-2.5 text-xs font-medium transition-colors group-open:rounded-none [&::-webkit-details-marker]:hidden">
                How this was worked out
                <PikaIcon
                  icon={ChevronDownIcon}
                  size={14}
                  className="text-muted-foreground transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <div className="space-y-3 px-4 pt-1 pb-4 text-xs leading-relaxed">
                <div className="text-pretty">{method}</div>
                {query && (
                  <pre className="bg-tray overflow-x-auto rounded-md px-3 py-2.5 font-mono text-[11px]">
                    {query}
                  </pre>
                )}
              </div>
            </details>
          </>
        )}
      </div>
      {followUps.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 px-1.5 pt-3 pb-1.5">
          <span className="text-muted-foreground mr-1 pl-1 text-xs @max-md:w-full">Ask next</span>
          {followUps.map(q => (
            <Button
              key={q}
              size="sm"
              variant="secondary"
              disabled={loading}
              onClick={() => onAsk?.(q)}
            >
              {q}
            </Button>
          ))}
        </div>
      )}
    </section>
  );
}
