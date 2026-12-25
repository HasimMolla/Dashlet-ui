"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { ArrowDownIcon, ChevronDownIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { compact, money } from "@/lib/dashlet";
import { Popover, type PopoverProps } from "@/components/dashlet/popover";
import { Slider } from "@/components/dashlet/slider";

export interface Model {
  name: string;
  /** What it is good at, in a few words. */
  note: string;
  /** Score in your own tests, from 0 to 100. */
  strength: number;
  /** Tokens it writes per second. */
  speed: number;
  /** Dollars per million tokens. */
  price: number;
  /** Tokens it can read at once. */
  context: number;
}

const traits = {
  strength: { label: "Strength", format: (v: number) => String(v), unit: "out of 100" },
  speed: { label: "Speed", format: (v: number) => `${v}/s`, unit: "tokens per second" },
  price: { label: "Price", format: (v: number) => money(v, 2), unit: "per million tokens" },
  context: { label: "Context", format: compact, unit: "tokens at once" },
};
type Trait = keyof typeof traits;

export interface ModelPickerProps extends Omit<
  PopoverProps,
  "button" | "children" | "value" | "onChange"
> {
  models: Model[];
  /** Name of the chosen model. */
  value: string;
  onChange: (name: string) => void;
  /** Steps of the effort slider, from least to most, with the tokens a typical answer takes at each. */
  efforts: { label: string; tokens: number }[];
  /** Index of the chosen step. */
  effort: number;
  onEffortChange: (step: number) => void;
}

export interface ModelListProps
  extends
    Omit<React.ComponentProps<"div">, "onChange">,
    Pick<
      ModelPickerProps,
      "models" | "value" | "onChange" | "efforts" | "effort" | "onEffortChange"
    > {}

/** The same choice without the menu, for a settings page. It takes the model and effort props of ModelPicker. */
export function ModelList({
  models,
  value,
  onChange,
  efforts,
  effort,
  onEffortChange,
  className,
  ...props
}: ModelListProps) {
  const [by, setBy] = React.useState<Trait>("strength");
  const name = React.useId();
  const keys = Object.keys(traits) as Trait[];
  const top = Object.fromEntries(keys.map(k => [k, Math.max(...models.map(m => m[k]))]));
  // The best comes first: the cheapest for price, the most for everything else.
  const sorted = [...models].sort((a, b) => (by === "price" ? a[by] - b[by] : b[by] - a[by]));
  const model = models.find(m => m.name === value) ?? models[0];
  const step = efforts[effort];
  const seconds = Math.max(1, Math.round(step.tokens / model.speed));

  return (
    <div
      className={cn("@container text-[13px]", className)}
      // In a form, such as a Composer, Enter on a choice would send the form.
      onKeyDown={e => {
        if (e.key === "Enter" && e.target instanceof HTMLInputElement) e.preventDefault();
      }}
      {...props}
    >
      <table className="w-full text-left">
        <caption className="sr-only">Models</caption>
        <thead>
          <tr className="text-muted-foreground text-xs">
            <th scope="col" className="pl-2.5 font-normal">
              Model
            </th>
            {keys.map(k => (
              <th
                key={k}
                scope="col"
                aria-sort={by !== k ? undefined : k === "price" ? "ascending" : "descending"}
                className="p-0 text-right font-normal last:pr-1"
              >
                <button
                  type="button"
                  onClick={() => setBy(k)}
                  className={cn(
                    "hover:text-foreground inline-flex h-8 items-center gap-0.5 rounded-sm px-1 @sm:px-1.5",
                    by === k && "text-foreground font-medium",
                  )}
                >
                  {by === k && (
                    <PikaIcon
                      icon={ArrowDownIcon}
                      size={11}
                      className="@max-sm:hidden"
                      aria-hidden
                    />
                  )}
                  {traits[k].label}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map(m => (
            <tr
              key={m.name}
              onClick={() => onChange(m.name)}
              className="group hover:bg-foreground/4 has-checked:bg-foreground/7 cursor-pointer transition-colors"
            >
              <th scope="row" className="rounded-l-md py-2 pr-1 pl-2.5 font-normal">
                <label className="has-focus-visible:outline-ring flex cursor-pointer items-center gap-2.5 rounded-xs has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
                  <input
                    type="radio"
                    name={name}
                    checked={m.name === model.name}
                    onChange={() => onChange(m.name)}
                    className="border-input bg-card checked:border-primary checked:bg-primary-foreground size-4 shrink-0 cursor-pointer appearance-none rounded-full border outline-none checked:border-5 @max-xs:sr-only"
                  />
                  <span>
                    <span className="block font-medium @sm:whitespace-nowrap">{m.name}</span>
                    <span className="text-muted-foreground block text-xs @max-sm:hidden">
                      {m.note}
                    </span>
                  </span>
                </label>
              </th>
              {keys.map(k => (
                <td key={k} className="px-1 last:rounded-r-md last:pr-2 @sm:pr-1.5 @sm:last:pr-2.5">
                  <span className="font-figure block text-right text-xs">
                    {traits[k].format(m[k])} <span className="sr-only">{traits[k].unit}</span>
                  </span>
                  <span
                    className="bg-foreground/10 mt-1.5 ml-auto block h-[3px] w-9 overflow-hidden rounded-full"
                    aria-hidden
                  >
                    <span
                      className={cn(
                        "block h-full min-w-px rounded-full transition-colors",
                        by === k ? "bg-primary" : "bg-foreground/40",
                      )}
                      style={{ width: `${Math.round((m[k] / top[k]) * 100)}%` }}
                    />
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div
        className="mt-2 border-t px-2.5 pt-3.5 pb-1"
        style={{ "--gap": `${100 / (efforts.length - 1)}%` } as React.CSSProperties}
      >
        <Slider
          label="Effort"
          valueText={`${step.label}, about ${compact(step.tokens)} tokens`}
          min={0}
          max={efforts.length - 1}
          step={1}
          value={effort}
          onChange={e => onEffortChange(Number(e.target.value))}
          className="[&_[aria-hidden]]:bg-size-[var(--gap)_100%]"
        />
        <div className="mt-1 flex justify-between px-2.5 text-[11px]" aria-hidden>
          {efforts.map((e, i) => (
            <span
              key={e.label}
              className={cn(
                "flex w-0 justify-center transition-colors",
                i === effort ? "font-medium" : "text-muted-foreground",
              )}
            >
              {e.label}
            </span>
          ))}
        </div>
        <dl
          aria-live="polite"
          className="bg-tray mt-3.5 grid grid-cols-2 gap-3 rounded-md px-3 py-2.5"
        >
          {[
            ["An answer takes", seconds < 90 ? `${seconds} s` : `${Math.round(seconds / 60)} min`],
            ["1,000 answers cost", money((step.tokens / 1000) * model.price, 2)],
          ].map(([label, text]) => (
            <div key={label}>
              <dt className="text-muted-foreground text-xs">{label}</dt>
              <dd className="font-figure mt-0.5 font-medium">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/** A menu to choose a model by what matters: strength, speed, price or context, with an effort slider and the cost of an answer. */
export function ModelPicker({
  models,
  value,
  onChange,
  efforts,
  effort,
  onEffortChange,
  panelClassName,
  ...props
}: ModelPickerProps) {
  return (
    <Popover
      button={
        <>
          {value}
          <span className="text-muted-foreground font-normal">{efforts[effort].label}</span>
          <PikaIcon icon={ChevronDownIcon} className="text-muted-foreground" aria-hidden />
        </>
      }
      aria-label={`Model: ${value}, effort: ${efforts[effort].label}`}
      // The panel lies over the page, so its margin on a phone depends on the window.
      panelClassName={cn("w-[26rem] max-w-[calc(100vw-1rem)] max-[27rem]:mx-2", panelClassName)}
      {...props}
    >
      <ModelList {...{ models, value, onChange, efforts, effort, onEffortChange }} />
    </Popover>
  );
}
