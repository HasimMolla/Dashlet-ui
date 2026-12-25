"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { Button } from "@/components/dashlet/button";
import { Checkbox } from "@/components/dashlet/checkbox";
import { fieldStyles } from "@/components/dashlet/input";

export interface Question {
  id: string;
  /** A word or two for the summary at the end. */
  label: string;
  text: string;
  /** Why the agent asks, or what the answer changes. */
  hint?: string;
  /** Answers to pick from. Leave out for a question that needs a text. */
  options?: { label: string; note?: string }[];
  /** More than one option can be picked. */
  several?: boolean;
  /** Placeholder of a text field, for answers that are not on the list. */
  other?: string;
}

export interface QuestionCardProps extends React.ComponentProps<"form"> {
  /** The agent that asks. */
  agent: string;
  questions: Question[];
  /** Receives the answers by the id of their question. A skipped question has an empty list. */
  onSend: (answers: Record<string, string[]>) => void;
  /** The answers were sent. The card then shows only the summary. */
  sent?: boolean;
  /** Shows an Undo button after sending. */
  onUndo?: () => void;
}

const row =
  "ring-border hover:bg-muted/60 has-checked:bg-soft has-checked:ring-primary/50 has-focus-visible:outline-ring flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 ring-1 transition-colors ring-inset has-focus-visible:outline-2 [&_input]:outline-none";

/** What an agent needs to know before it can go on: one question at a time, then a summary to check and send. */
export function QuestionCard({
  agent,
  questions,
  onSend,
  sent = false,
  onUndo,
  className,
  ...props
}: QuestionCardProps) {
  const [at, setAt] = React.useState(0);
  /* Set while someone goes back from the summary to change one answer. */
  const [fixing, setFixing] = React.useState(false);
  const [picks, setPicks] = React.useState<Record<string, string[]>>({});
  const [texts, setTexts] = React.useState<Record<string, string>>({});
  const form = React.useRef<HTMLFormElement>(null);
  const name = React.useId();

  const last = questions.length;
  const step = sent ? last : at;
  const answer = (q: Question) =>
    [...(picks[q.id] ?? []), texts[q.id]?.trim() ?? ""].filter(Boolean);
  const answers = Object.fromEntries(questions.map(q => [q.id, answer(q)]));
  const ready = step === last || answers[questions[step].id].length > 0;

  const go = (to: number, fix = false) => {
    setAt(to);
    setFixing(fix);
    // The new step is on the page after this render. The summary has no field, so its button gets the focus.
    requestAnimationFrame(() => {
      const box = `[data-step="${to}"]`;
      [`${box} :checked`, `${box} :is(input, textarea)`, "[type=submit]"]
        .map(s => form.current?.querySelector<HTMLElement>(s))
        .find(Boolean)
        ?.focus();
    });
  };
  const next = () => go(fixing ? last : step + 1);
  const pick = (q: Question, label: string, on: boolean) => {
    const now = picks[q.id] ?? [];
    setPicks({
      ...picks,
      [q.id]: !q.several ? [label] : on ? [...now, label] : now.filter(l => l !== label),
    });
    if (!q.several) setTexts({ ...texts, [q.id]: "" });
  };
  const write = (q: Question, text: string) => {
    setTexts({ ...texts, [q.id]: text });
    if (!q.several && text) setPicks({ ...picks, [q.id]: [] });
  };
  const layer = (on: boolean) =>
    cn(
      "[grid-area:1/1] min-w-0 p-3.5 transition-opacity duration-200 motion-reduce:transition-none",
      !on && "invisible opacity-0",
    );

  return (
    <form
      ref={form}
      aria-label={`Questions from ${agent}`}
      onSubmit={e => {
        e.preventDefault();
        if (!ready) return;
        if (step === last) onSend(answers);
        else next();
      }}
      className={cn(
        "bg-tray ring-foreground/6 @container min-w-0 rounded-xl p-1.5 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      <header className="flex items-center gap-2 px-2 pt-1 pb-2.5">
        <Avatar name={agent} size="sm" />
        <h3 className="mr-auto">
          <span className="font-medium">{agent}</span>{" "}
          <span className="text-muted-foreground">
            {sent ? "has your answers" : "needs to know"}
          </span>
        </h3>
        <span className="flex gap-0.5" aria-hidden>
          {questions.map((q, i) => (
            <span
              key={q.id}
              className={cn(
                "h-1 w-3 rounded-full transition-colors",
                i < step || sent ? "bg-primary" : i === step ? "bg-primary/45" : "bg-foreground/12",
              )}
            />
          ))}
        </span>
        <span
          className="text-muted-foreground font-figure text-xs whitespace-nowrap"
          aria-live="polite"
        >
          {step === last ? "Summary" : `${step + 1} of ${last}`}
        </span>
      </header>

      {/* Every step lies in the same place, so the card keeps the height of the tallest one until it is sent. */}
      <div className="bg-card shadow-raised grid rounded-lg">
        {(sent ? [] : questions).map((q, i) => (
          <fieldset key={q.id} data-step={i} inert={i !== step} className={layer(i === step)}>
            <legend className="float-left w-full text-[15px] leading-snug font-medium text-pretty">
              {q.text}
            </legend>
            {q.hint && (
              <p className="text-muted-foreground clear-both pt-1 text-xs text-pretty">{q.hint}</p>
            )}
            <div className="clear-both space-y-1.5 pt-3.5">
              {q.options?.map(o => {
                const choice = {
                  name: `${name}${q.id}`,
                  checked: picks[q.id]?.includes(o.label) ?? false,
                  onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                    pick(q, o.label, e.target.checked),
                };
                const text = (
                  <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-medium">{o.label}</span>
                    {o.note && <span className="text-muted-foreground text-xs">{o.note}</span>}
                  </span>
                );
                return q.several ? (
                  <Checkbox key={o.label} label={text} className={row} {...choice} />
                ) : (
                  <label key={o.label} className={row}>
                    <input
                      type="radio"
                      className="border-input bg-card checked:border-primary checked:bg-primary-foreground size-4 shrink-0 cursor-[inherit] appearance-none rounded-full border outline-none checked:border-5"
                      {...choice}
                    />
                    {text}
                  </label>
                );
              })}
              {(q.other || !q.options) &&
                (q.options ? (
                  <input
                    aria-label={q.other}
                    placeholder={q.other}
                    value={texts[q.id] ?? ""}
                    onChange={e => write(q, e.target.value)}
                    className={fieldStyles}
                  />
                ) : (
                  <textarea
                    aria-label={q.text}
                    placeholder={q.other}
                    rows={4}
                    value={texts[q.id] ?? ""}
                    onChange={e => write(q, e.target.value)}
                    className={cn(fieldStyles, "block h-auto resize-none py-2 leading-relaxed")}
                  />
                ))}
            </div>
          </fieldset>
        ))}
        <div data-step={last} inert={step !== last} className={layer(step === last)}>
          <h4 className="text-[15px] leading-snug font-medium">
            {sent ? "What you answered" : "Is this right?"}
          </h4>
          <dl className="mt-2 divide-y">
            {questions.map((q, i) => (
              <div
                key={q.id}
                className="grid grid-cols-[5.5rem_minmax(0,1fr)_auto] items-baseline gap-x-3 py-2"
              >
                <dt className="text-muted-foreground">{q.label}</dt>
                <dd className={cn(!answers[q.id].length && "text-muted-foreground")}>
                  {answers[q.id].join(", ") || "Skipped"}
                </dd>
                {!sent && (
                  <button
                    type="button"
                    onClick={() => go(i, true)}
                    aria-label={`Change ${q.label}`}
                    className="text-primary-text rounded-xs text-xs font-medium hover:underline"
                  >
                    Change
                  </button>
                )}
              </div>
            ))}
          </dl>
        </div>
      </div>

      <footer className="flex min-h-10 items-center justify-end gap-1.5 px-1.5 pt-3 pb-1.5">
        {sent ? (
          onUndo && (
            <Button size="sm" variant="ghost" onClick={onUndo}>
              Undo
            </Button>
          )
        ) : (
          <>
            {step > 0 && !fixing && (
              <Button size="sm" variant="ghost" className="mr-auto" onClick={() => go(step - 1)}>
                Back
              </Button>
            )}
            {step < last && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setPicks({ ...picks, [questions[step].id]: [] });
                  setTexts({ ...texts, [questions[step].id]: "" });
                  next();
                }}
              >
                Skip
              </Button>
            )}
            <Button size="sm" type="submit" disabled={!ready}>
              {step === last ? "Send answers" : fixing ? "Done" : "Next"}
            </Button>
          </>
        )}
      </footer>
    </form>
  );
}
