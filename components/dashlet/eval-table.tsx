"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { ChevronRightIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { inkOn } from "@/lib/dashlet";
import { Delta } from "@/components/dashlet/delta";
import { shade } from "@/components/dashlet/heatmap";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel, type PanelProps } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";

export interface EvalCase {
  id: string;
  /** What the case checks, in a few words. */
  name: string;
  /** What the model was sent. */
  input: string;
  /** What a good answer does. */
  expected: string;
  /** One result per version, in the same order. */
  results: {
    /** From 0 to 100. */
    score: number;
    answer: string;
    /** What cost it points. */
    why?: string;
  }[];
}

export interface EvalTableProps extends Omit<PanelProps, "children" | "flush"> {
  /** Oldest first. The last one is compared with the others. */
  versions: { name: string; note?: string }[];
  cases: EvalCase[];
  /** Lowest score that passes. */
  pass?: number;
  /** Id of the case that is open at the start. */
  defaultOpen?: string;
}

/* Squared, so that the good scores do not all look the same. */
const tint = (score: number) => shade((score / 100) ** 2 * 0.62);

/** Test cases against the versions of a model or prompt: which ones pass, what got worse, and the answers side by side. */
export function EvalTable({
  versions,
  cases,
  pass = 80,
  defaultOpen,
  title = "Test cases",
  hint = `${pass} points to pass`,
  ...props
}: EvalTableProps) {
  const last = versions.length - 1;
  const [filter, setFilter] = React.useState<"all" | "failed" | "worse">("all");
  const [open, setOpen] = React.useState(defaultOpen);
  const [older, setOlder] = React.useState(last - 1);
  const id = React.useId();

  const lists = {
    all: cases,
    failed: cases.filter(c => c.results[last].score < pass),
    worse: cases.filter(c => c.results[last].score < c.results[last - 1]?.score),
  };
  const rates = versions.map((_, v) =>
    Math.round((cases.filter(c => c.results[v].score >= pass).length / cases.length) * 100),
  );

  return (
    <Panel title={title} hint={hint} flush {...props}>
      <div className="@container relative pb-3 text-[13px]">
        {/* With room to spare, the filter moves into the empty corner of the table. */}
        <div className="px-4 pb-3 @xl:absolute @xl:pt-3">
          <Segmented
            label="Cases to show"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: `All ${cases.length}` },
              { value: "failed", label: `Failed ${lists.failed.length}` },
              { value: "worse", label: `Got worse ${lists.worse.length}` },
            ]}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <caption className="sr-only">{title}, scores from 0 to 100 for each version</caption>
            <thead>
              <tr className="border-t text-xs">
                <td />
                {versions.map(v => (
                  <th key={v.name} scope="col" className="px-0.5 pt-3 font-medium last:pr-4">
                    {v.name}
                    <span className="text-muted-foreground block font-normal">{v.note}</span>
                  </th>
                ))}
              </tr>
              <tr className="border-b align-baseline">
                <th scope="row" className="pl-4 text-left font-medium">
                  Pass rate
                </th>
                {rates.map((rate, v) => (
                  <td key={v} className="px-0.5 pt-1 pb-3 text-center text-xs last:pr-4">
                    <span className="font-display block text-xl leading-7 font-medium tracking-tight tabular-nums">
                      {rate}%
                    </span>
                    {v ? (
                      <Delta value={rate - rates[v - 1]} digits={0} suffix="" />
                    ) : (
                      <span className="text-muted-foreground">Baseline</span>
                    )}
                  </td>
                ))}
              </tr>
            </thead>
            <tbody className="before:block before:h-2">
              {lists[filter].map(c => {
                const on = c.id === open;
                return (
                  <React.Fragment key={c.id}>
                    {/* The click on the button reaches the row, so the whole row opens it. */}
                    <tr
                      onClick={() => setOpen(on ? undefined : c.id)}
                      className="group cursor-pointer"
                    >
                      <th scope="row" className="w-full py-0.5 pr-2 pl-3 text-left font-normal">
                        <button
                          type="button"
                          aria-expanded={on}
                          aria-controls={on ? `${id}${c.id}` : undefined}
                          className="flex min-h-8 items-center gap-1.5 text-left leading-tight"
                        >
                          <PikaIcon
                            icon={ChevronRightIcon}
                            size={14}
                            className={cn(
                              "text-muted-foreground group-hover:text-foreground shrink-0 transition-transform",
                              on && "rotate-90",
                            )}
                            aria-hidden
                          />
                          <span className={cn("group-hover:underline", on && "font-medium")}>
                            {c.name}
                          </span>
                        </button>
                      </th>
                      {c.results.map((r, v) => (
                        <td key={v} className="p-px last:pr-4">
                          <span
                            className="font-figure flex h-8 min-w-12 items-center justify-center gap-1 rounded-xs text-xs @xl:min-w-24"
                            style={{ background: tint(r.score), color: inkOn(tint(r.score)) }}
                          >
                            {r.score < pass && (
                              <Lamp status="critical" className="[&_svg]:size-2.5">
                                <span className="sr-only">failed</span>
                              </Lamp>
                            )}
                            {r.score}
                          </span>
                        </td>
                      ))}
                    </tr>
                    {on && (
                      <tr id={`${id}${c.id}`}>
                        <td colSpan={versions.length + 1} className="py-2">
                          <div className="bg-tray border-y p-4 transition-opacity duration-200 starting:opacity-0">
                            <dl className="grid gap-x-1.5 gap-y-2 @lg:grid-cols-2">
                              {[
                                ["The message", c.input],
                                ["A good answer", c.expected],
                              ].map(([term, text]) => (
                                <div key={term} className="px-3.5">
                                  <dt className="text-muted-foreground text-xs">{term}</dt>
                                  <dd className="mt-0.5 text-pretty">{text}</dd>
                                </div>
                              ))}
                            </dl>
                            <div className="mt-3.5 grid gap-1.5 @lg:grid-cols-2">
                              {[older, last]
                                .filter(v => v >= 0)
                                .map(v => {
                                  const r = c.results[v];
                                  const passed = r.score >= pass;
                                  return (
                                    <div
                                      key={v === last ? "last" : "older"}
                                      className="bg-card shadow-raised rounded-lg p-3.5"
                                    >
                                      <div className="mb-2.5 flex h-7.5 items-center justify-between gap-2">
                                        {v < last && last > 1 ? (
                                          <Segmented
                                            label="Older version"
                                            value={versions[older].name}
                                            onChange={name =>
                                              setOlder(versions.findIndex(o => o.name === name))
                                            }
                                            options={versions.slice(0, last).map(o => o.name)}
                                          />
                                        ) : (
                                          <h4 className="font-medium">{versions[v].name}</h4>
                                        )}
                                        <Lamp
                                          status={passed ? "good" : "critical"}
                                          className="font-figure text-xs"
                                        >
                                          {passed ? "Passed" : "Failed"} with {r.score}
                                        </Lamp>
                                      </div>
                                      <p className="leading-relaxed text-pretty">{r.answer}</p>
                                      {r.why && (
                                        <p className="text-muted-foreground mt-2 text-xs text-pretty">
                                          {r.why}
                                        </p>
                                      )}
                                    </div>
                                  );
                                })}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {!lists[filter].length && (
                <tr>
                  <td
                    colSpan={versions.length + 1}
                    className="text-muted-foreground px-4 py-8 text-center"
                  >
                    {filter === "failed" ? "Every case passes" : "No case got worse"} in{" "}
                    {versions[last].name}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Panel>
  );
}
