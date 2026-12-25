"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { CheckTickCircleIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { Lamp } from "@/components/dashlet/lamp";

export interface ChoiceOption {
  id: string;
  name: string;
  /** A word or two under the name. */
  note?: string;
  /** One value per criterion, in the same order. Mark the best one of a row, and any that rules the option out. */
  values: (string | { text: string; mark: "best" | "bad" })[];
}

export interface ChoiceCardProps extends React.ComponentProps<"section"> {
  title: string;
  /** What limits the choice, such as a deadline or a budget. */
  hint?: string;
  criteria: string[];
  /** Three options, side by side. */
  options: ChoiceOption[];
  /** Id of the option to recommend. */
  best: string;
  /** Why, in one sentence. */
  reason: string;
  /** Word on the button before the name: "Book", "Order". */
  verb?: string;
  /** What to know before choosing, such as how long the offers hold. */
  note?: string;
  /** Id of the option that was taken. */
  chosen?: string;
  onChoose: (id: string) => void;
  /** Takes the choice back. */
  onCancel: () => void;
}

/** Three options on the same criteria, with one recommended and the reason in a sentence. */
export function ChoiceCard({
  title,
  hint,
  criteria,
  options,
  best,
  reason,
  verb = "Choose",
  note,
  chosen,
  onChoose,
  onCancel,
  className,
  ...props
}: ChoiceCardProps) {
  const name = React.useId();
  const [pick, setPick] = React.useState(best);
  const open = options.find(o => o.id === (chosen ?? pick))!;
  const tint = (o: ChoiceOption) => o === open && "bg-primary/6";
  // Narrow, every criterion is a line above its three values. Roles keep it a table for screen readers.
  const row = "grid grid-cols-3 @md:table-row";
  return (
    <section
      className={cn(
        "bg-tray ring-foreground/6 @container rounded-xl p-1.5 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-center gap-x-2 px-3.5 pb-1.5">
        <h3 className="min-w-0 py-1.25 leading-5 font-medium">{title}</h3>
        {hint && <p className="text-muted-foreground text-xs leading-5">{hint}</p>}
      </header>

      <p className="bg-card shadow-raised rounded-lg p-3.5 text-pretty">
        <span className="font-medium">{options.find(o => o.id === best)!.name}</span> {reason}
      </p>

      <div className="bg-card shadow-raised mt-1.5 overflow-hidden rounded-lg">
        <table role="table" className="block w-full table-fixed text-left @md:table">
          <caption className="sr-only">{title}</caption>
          <thead role="rowgroup" className="block @md:table-header-group">
            <tr role="row" className={row}>
              <td className="hidden w-28 @md:table-cell" />
              {options.map(o => (
                <th
                  key={o.id}
                  role="columnheader"
                  scope="col"
                  className={cn("p-0 align-bottom font-normal transition-colors", tint(o))}
                >
                  <label className="has-focus-visible:outline-ring relative flex h-full cursor-pointer flex-col p-3 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-disabled:cursor-default @md:px-3.5">
                    <span className="mb-2 flex h-5 items-center justify-between gap-1">
                      <input
                        type="radio"
                        name={name}
                        checked={o === open}
                        disabled={!!chosen}
                        onChange={() => setPick(o.id)}
                        className="border-input bg-card checked:border-primary size-4 shrink-0 cursor-[inherit] appearance-none rounded-full border outline-none checked:border-5"
                      />
                      {o.id === best && <Badge tone="accent">Best fit</Badge>}
                    </span>
                    <span className="truncate font-medium">{o.name}</span>
                    {o.note && (
                      <span className="text-muted-foreground truncate text-xs">{o.note}</span>
                    )}
                  </label>
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className="block @md:table-row-group">
            {criteria.map((c, i) => (
              <tr key={c} role="row" className={cn(row, "relative border-t @md:*:border-t")}>
                <th
                  role="rowheader"
                  scope="row"
                  className="text-muted-foreground absolute top-2 left-3 text-xs font-normal @md:static @md:py-2.5 @md:pr-2 @md:pl-3.5"
                >
                  {c}
                </th>
                {options.map(o => {
                  const v = o.values[i];
                  const { text, mark } = typeof v === "string" ? { text: v, mark: undefined } : v;
                  return (
                    <td
                      key={o.id}
                      role="cell"
                      className={cn(
                        "font-figure px-3 pt-6.5 pb-2 transition-colors @md:px-3.5 @md:py-2.5",
                        tint(o),
                      )}
                    >
                      <span
                        className={cn(
                          "flex items-center gap-1.5",
                          mark === "best" && "font-medium",
                        )}
                      >
                        {text}
                        {mark === "best" && (
                          <PikaIcon
                            icon={CheckTickCircleIcon}
                            role="img"
                            aria-label="best"
                            className="text-good-text size-3.5 shrink-0"
                          />
                        )}
                        {mark === "bad" && <Lamp status="warn" className="[&_svg]:size-2.5" />}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex min-h-11 items-center gap-3 pt-1.5 pr-1 pl-3.5">
        <p role="status" className="min-w-0 flex-1 truncate text-xs">
          {chosen ? (
            <Lamp status="good" className="text-xs">
              You chose {open.name}
            </Lamp>
          ) : (
            <span className="text-muted-foreground">{note}</span>
          )}
        </p>
        {chosen ? (
          <Button size="sm" variant="ghost" onClick={onCancel}>
            Take it back
          </Button>
        ) : (
          <Button size="sm" onClick={() => onChoose(open.id)}>
            {verb} {open.name}
          </Button>
        )}
      </div>
    </section>
  );
}
