"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CheckTickCircleIcon,
  ChevronDownIcon,
  MultipleCrossCancelCircleIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { arcPath, type Status } from "@/lib/dashlet";
import { Avatar } from "@/components/dashlet/avatar";
import { Button } from "@/components/dashlet/button";
import { fieldStyles, Input } from "@/components/dashlet/input";
import { Lamp } from "@/components/dashlet/lamp";

export interface ApprovalCardProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** The agent that asks. */
  agent: string;
  /** What it wants to do, in a few words. */
  title: string;
  /** Exactly what will happen, line by line. */
  facts: {
    label: string;
    value: string;
    note?: string;
    /** The value can be corrected before it is approved. */
    edit?: boolean;
    /** Opens under the line, such as the full text of an email. */
    more?: React.ReactNode;
  }[];
  /** Why the agent thinks this is right. */
  reason: React.ReactNode;
  /** What it costs if this is wrong, and whether it can be taken back. */
  risk: { status: Status; text: React.ReactNode };
  /** How long the request stays open: a short text, and the share of the time that is left, from 1 to 0. */
  closes?: { text: string; left: number };
  /** Says what the main button does. */
  approveLabel?: string;
  /** Reasons to decline with one click. */
  reasons?: string[];
  /** Folds the card into one line. */
  decision?: { approved: boolean; by: string; time: string; note?: string };
  /** Receives the corrected values by their label. Empty when nothing was changed. */
  onApprove: (changes: Record<string, string>) => void;
  onDecline: (reason: string) => void;
  /** Shows an Undo button after the decision. */
  onUndo?: () => void;
}

/** Something an agent wants to do that needs a person: what will happen, why, what it costs if wrong, and three ways to answer. */
export function ApprovalCard({
  agent,
  title,
  facts,
  reason,
  risk,
  closes,
  approveLabel = "Approve",
  reasons = [],
  decision,
  onApprove,
  onDecline,
  onUndo,
  className,
  ...props
}: ApprovalCardProps) {
  const [mode, setMode] = React.useState<"read" | "change" | "decline">("read");
  const [edits, setEdits] = React.useState<Record<string, string>>({});
  const id = React.useId();
  const firstEdit = facts.find(f => f.edit)?.label;
  const decline = (text: string) => {
    setMode("read");
    onDecline(text);
  };
  const row = "grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 @sm:grid-cols-[5.5rem_minmax(0,1fr)]";

  return (
    <section
      aria-labelledby={id}
      className={cn(
        "bg-tray ring-foreground/6 @container min-w-0 rounded-xl text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      <div aria-live="polite">
        {decision && (
          <div className="flex items-center gap-2.5 py-2 pr-2 pl-3 transition-opacity duration-200 starting:opacity-0">
            <PikaIcon
              icon={decision.approved ? CheckTickCircleIcon : MultipleCrossCancelCircleIcon}
              size={16}
              className={cn(
                "shrink-0",
                decision.approved ? "text-good-text" : "text-muted-foreground",
              )}
              aria-hidden
            />
            <p className="flex min-w-0 flex-1 flex-wrap gap-x-2 py-1">
              <span className="font-medium">{title}</span>
              <span className="text-muted-foreground">
                {decision.approved ? "Approved" : "Declined"} by {decision.by}, {decision.time}
                {decision.note && `. ${decision.note}`}
              </span>
            </p>
            {onUndo && (
              <Button size="sm" variant="ghost" onClick={onUndo}>
                Undo
              </Button>
            )}
          </div>
        )}
      </div>
      <div
        inert={!!decision}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200 motion-reduce:transition-none",
          decision ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-1.5 p-1.5">
            <header className="flex flex-wrap items-center gap-x-2 gap-y-1 px-2 pt-1 pb-0.5">
              <Avatar name={agent} size="sm" />
              <span className="mr-auto">
                <span className="font-medium">{agent}</span>{" "}
                <span className="text-muted-foreground">needs your approval</span>
              </span>
              {closes && (
                <span className="text-muted-foreground font-figure flex items-center gap-1.5 text-xs">
                  <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
                    <circle
                      cx={8}
                      cy={8}
                      r={6}
                      className="stroke-foreground/12 fill-none stroke-2"
                    />
                    <path
                      d={arcPath(8, 8, 6, 360 - closes.left * 360, 360)}
                      className={cn(
                        "fill-none stroke-2",
                        closes.left < 0.2 ? "stroke-critical" : "stroke-muted-foreground",
                      )}
                    />
                  </svg>
                  {closes.text}
                </span>
              )}
            </header>
            <div className="bg-card shadow-raised rounded-lg p-3.5">
              <h3 id={id} className="text-[15px] leading-snug font-medium">
                {title}
              </h3>
              <dl className="mt-2.5 divide-y">
                {facts.map(f => {
                  const value = (
                    <>
                      <span className="font-figure">{f.value}</span>
                      {f.note && <span className="text-muted-foreground">{f.note}</span>}
                    </>
                  );
                  const line = "flex flex-wrap items-baseline gap-x-1.5";
                  return (
                    <div key={f.label} className={cn(row, "py-2 last:pb-0")}>
                      <dt className="text-muted-foreground">{f.label}</dt>
                      <dd className={cn(!f.more && line)}>
                        {f.more ? (
                          <details className="group">
                            <summary className="flex list-none gap-2 rounded-xs [&::-webkit-details-marker]:hidden">
                              <span className={cn(line, "flex-1")}>{value}</span>
                              <PikaIcon
                                icon={ChevronDownIcon}
                                size={14}
                                className="text-muted-foreground mt-[3px] shrink-0 transition-transform group-open:rotate-180"
                                aria-hidden
                              />
                            </summary>
                            <div className="bg-tray mt-2 rounded-md px-3 py-2.5 text-xs leading-relaxed text-pretty whitespace-pre-line">
                              {f.more}
                            </div>
                          </details>
                        ) : mode === "change" && f.edit ? (
                          <>
                            <input
                              aria-label={f.label}
                              autoFocus={f.label === firstEdit}
                              value={edits[f.label] ?? f.value}
                              onChange={e => setEdits({ ...edits, [f.label]: e.target.value })}
                              className={cn(
                                fieldStyles,
                                "font-figure -my-1 mr-1 field-sizing-content h-7 w-auto max-w-full min-w-20 rounded-sm px-2",
                              )}
                            />
                            <span className="text-muted-foreground">{f.note}</span>
                          </>
                        ) : (
                          value
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
            <dl className="bg-card shadow-raised space-y-2.5 rounded-lg p-3.5">
              <div className={row}>
                <dt className="text-muted-foreground">Why</dt>
                <dd className="text-pretty">{reason}</dd>
              </div>
              <div className={row}>
                <dt className="text-muted-foreground">If wrong</dt>
                <dd className="flex gap-2 text-pretty">
                  <Lamp status={risk.status} className="h-[1.5em]" />
                  <span>{risk.text}</span>
                </dd>
              </div>
            </dl>
            {mode === "decline" ? (
              <form
                className="space-y-1.5 p-1.5"
                onSubmit={e => {
                  e.preventDefault();
                  decline(String(new FormData(e.currentTarget).get("reason")).trim());
                }}
              >
                {reasons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {reasons.map(r => (
                      <Button key={r} size="sm" variant="secondary" onClick={() => decline(r)}>
                        {r}
                      </Button>
                    ))}
                  </div>
                )}
                <div className="flex gap-1.5">
                  <Input
                    name="reason"
                    autoFocus
                    autoComplete="off"
                    aria-label="Reason for declining"
                    placeholder={
                      reasons.length ? "Another reason" : "Reason, for the agent to read"
                    }
                    className="flex-1 [&_input]:h-7 [&_input]:text-xs"
                  />
                  <Button size="sm" variant="ghost" onClick={() => setMode("read")}>
                    Back
                  </Button>
                  <Button size="sm" variant="secondary" type="submit">
                    Decline
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex items-center justify-end gap-1.5 p-1.5">
                <Button
                  size="sm"
                  variant="ghost"
                  className="mr-auto"
                  onClick={() => {
                    if (mode === "read") return setMode("decline");
                    setEdits({});
                    setMode("read");
                  }}
                >
                  {mode === "read" ? "Decline" : "Cancel"}
                </Button>
                {mode === "read" && firstEdit && (
                  <Button size="sm" variant="secondary" onClick={() => setMode("change")}>
                    Change
                  </Button>
                )}
                <Button
                  size="sm"
                  onClick={() => {
                    setMode("read");
                    onApprove(
                      Object.fromEntries(
                        Object.entries(edits).filter(
                          ([label, value]) => facts.find(f => f.label === label)?.value !== value,
                        ),
                      ),
                    );
                  }}
                >
                  {approveLabel}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
