"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ArrowRightIcon,
  CheckTickCircleIcon,
  MultipleCrossCancelCircleIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { Button } from "@/components/dashlet/button";

export interface Change {
  id: string;
  field: string;
  /** Leave out when the field is empty now. */
  before?: string;
  after: string;
  /** Where the agent has it from. */
  reason: string;
}

export interface ChangeCardProps extends React.ComponentProps<"section"> {
  /** The agent that proposes the changes. */
  agent: string;
  /** What is changed: a customer, an order, a product. */
  record: string;
  changes: Change[];
  /** Called with the ids of the accepted changes, once every change has an answer. */
  onSave: (accepted: string[]) => void;
  /** Who saved and when. The card then shows the record as it is now. */
  saved?: { by: string; time: string };
  /** Shows an Undo button after saving. */
  onUndo?: () => void;
}

/** Splits b into the start it shares with a, the part that is new, and the end it shares with a. */
const split = (a: string, b: string) => {
  const most = Math.min(a.length, b.length);
  let head = 0;
  while (head < most && a[head] === b[head]) head++;
  let tail = 0;
  while (tail < most - head && a.at(-1 - tail) === b.at(-1 - tail)) tail++;
  return [b.slice(0, head), b.slice(head, b.length - tail), b.slice(b.length - tail)];
};

const count = (n: number) => `${n} ${n === 1 ? "change" : "changes"}`;

/** Changes an agent proposes to a record, each with its reason. Accept or reject them one by one, or all at once. */
export function ChangeCard({
  agent,
  record,
  changes,
  onSave,
  saved,
  onUndo,
  className,
  ...props
}: ChangeCardProps) {
  const [answers, setAnswers] = React.useState<Record<string, boolean | undefined>>({});
  const id = React.useId();
  const accepted = changes.filter(c => answers[c.id]);
  const open = changes.filter(c => answers[c.id] === undefined);
  const set = (change: string, yes: boolean) =>
    setAnswers({ ...answers, [change]: answers[change] === yes ? undefined : yes });

  return (
    <section
      aria-labelledby={id}
      className={cn(
        "bg-tray ring-foreground/6 @container min-w-0 rounded-xl p-1.5 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      <header className="flex items-center gap-2.5 px-2 pt-1 pb-2.5">
        <Avatar name={agent} />
        <div className="min-w-0 flex-1">
          <h3 id={id} className="font-medium">
            {record}
          </h3>
          <p className="text-muted-foreground text-xs">
            {saved
              ? `${count(accepted.length)} from ${agent}`
              : `${agent} proposes ${count(changes.length)}`}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-figure text-xs" aria-live="polite">
            {changes.length - open.length} of {changes.length}
            <span className="text-muted-foreground"> decided</span>
          </p>
          <span className="mt-1.5 flex justify-end gap-0.5" aria-hidden>
            {changes.map(c => (
              <span
                key={c.id}
                className={cn(
                  "h-1 w-3 rounded-full transition-colors",
                  answers[c.id] === undefined
                    ? "bg-foreground/12"
                    : answers[c.id]
                      ? "bg-good"
                      : "bg-muted-foreground",
                )}
              />
            ))}
          </span>
        </div>
      </header>
      <ul className="bg-card shadow-raised divide-y rounded-lg">
        {changes.map(c => {
          const answer = answers[c.id];
          const [head, middle, tail] = split(c.before ?? "", c.after);
          return (
            <li
              key={c.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 py-2.5 pr-2.5 pl-3.5 @md:grid-cols-[6.5rem_minmax(0,1fr)_auto]"
            >
              <span className="text-muted-foreground @max-md:col-start-1 @max-md:text-xs">
                {c.field}
              </span>
              <div className="min-w-0 @max-md:col-start-1">
                {answer === undefined ? (
                  <p className="flex flex-wrap items-center gap-x-2">
                    {c.before === undefined ? (
                      <span className="text-muted-foreground">Empty</span>
                    ) : (
                      <del className="text-muted-foreground decoration-muted-foreground/60">
                        {c.before}
                      </del>
                    )}
                    <PikaIcon
                      icon={ArrowRightIcon}
                      size={13}
                      className="text-muted-foreground"
                      aria-label="becomes"
                    />
                    <ins className="font-medium no-underline">
                      {head}
                      <span className="bg-primary/12 text-primary-text rounded-xs box-decoration-clone px-0.5">
                        {middle}
                      </span>
                      {tail}
                    </ins>
                  </p>
                ) : (
                  <p className="font-medium">{answer ? c.after : (c.before ?? "Empty")}</p>
                )}
                <p className="text-muted-foreground mt-0.5 text-xs text-pretty">
                  {answer === undefined
                    ? c.reason
                    : answer
                      ? `Was ${c.before ?? "empty"}`
                      : "Stays as it is"}
                </p>
              </div>
              {!saved && (
                <div className="flex self-center @max-md:col-start-2 @max-md:row-span-2 @max-md:row-start-1">
                  {[
                    { yes: false, word: "Reject", icon: MultipleCrossCancelCircleIcon },
                    { yes: true, word: "Accept", icon: CheckTickCircleIcon },
                  ].map(({ yes, word, icon }) => (
                    <Button
                      key={word}
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`${word} ${c.field}`}
                      aria-pressed={answer === yes}
                      title={word}
                      onClick={() => set(c.id, yes)}
                      className={cn(
                        "text-muted-foreground hover:text-foreground [&_svg]:size-4.5",
                        answer === yes &&
                          (yes ? "text-good-text hover:text-good-text" : "text-foreground"),
                        answer === !yes && "opacity-40",
                      )}
                    >
                      <PikaIcon icon={icon} aria-hidden />
                    </Button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <footer className="flex min-h-10 flex-wrap items-center justify-end gap-1.5 px-1.5 pt-3 pb-1.5">
        <p className={cn("text-muted-foreground mr-auto pl-2 text-xs", !saved && "@max-md:w-full")}>
          {saved
            ? `Saved by ${saved.by}, ${saved.time}`
            : open.length === changes.length
              ? "Nothing changes until you save"
              : `${accepted.length} accepted, ${changes.length - open.length - accepted.length} rejected`}
        </p>
        {saved ? (
          onUndo && (
            <Button size="sm" variant="ghost" onClick={onUndo}>
              Undo
            </Button>
          )
        ) : (
          <>
            {open.length > 0 && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  setAnswers({ ...answers, ...Object.fromEntries(open.map(c => [c.id, true])) })
                }
              >
                Accept {open.length === changes.length ? "all" : "the rest"}
              </Button>
            )}
            <Button
              size="sm"
              disabled={open.length > 0}
              onClick={() => onSave(accepted.map(c => c.id))}
            >
              Save {accepted.length > 0 && count(accepted.length)}
            </Button>
          </>
        )}
      </footer>
    </section>
  );
}
