"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { MinusIcon, PlusIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/dashlet";
import { fieldStyles } from "@/components/dashlet/input";

export interface NumberFieldProps extends Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step"
> {
  /** Shown above the field. Leave it out only if you pass aria-label. */
  label?: React.ReactNode;
  /** Help under the field. */
  hint?: React.ReactNode;
  /** Replaces the hint and marks the field as invalid. */
  error?: React.ReactNode;
  value: number;
  /** Called while someone types or steps, always with a number inside the limits. */
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** What one press adds. Its decimals are the ones the field keeps. */
  step?: number;
  /** Shown after the number: a currency, a weight, a time. */
  unit?: React.ReactNode;
}

/** A number to type or to step. Hold a button to go faster; the arrow keys work as well. */
export function NumberField({
  label,
  hint,
  error,
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  unit,
  className,
  id,
  disabled,
  ...props
}: NumberFieldProps) {
  const auto = React.useId();
  const field = id ?? auto;
  const note = error ?? hint;
  const digits = String(step).split(".")[1]?.length ?? 0;
  const tidy = (n: number) => Number(clamp(n, min, max).toFixed(digits));

  // What is being typed. It may be empty or out of range for a moment.
  const [draft, setDraft] = React.useState<string>();
  const settle = () => {
    if (draft) onChange(tidy(Number(draft)));
    setDraft(undefined);
  };
  const nudge = (by: number) => {
    setDraft(undefined);
    onChange(tidy((draft ? Number(draft) : value) + by * step));
  };

  const [held, setHeld] = React.useState(0);
  const repeated = React.useRef(false);
  const repeat = React.useEffectEvent(() => {
    repeated.current = true;
    nudge(held);
  });
  React.useEffect(() => {
    if (!held) return;
    let every: ReturnType<typeof setInterval>;
    const wait = setTimeout(() => (every = setInterval(repeat, 60)), 400);
    return () => {
      clearTimeout(wait);
      clearInterval(every);
    };
  }, [held]);

  return (
    <div className={cn("min-w-0", className)}>
      {label && (
        <label htmlFor={field} className="mb-1.5 block text-[13px] font-medium">
          {label}
        </label>
      )}
      <div
        className={cn(
          fieldStyles,
          "has-focus-visible:outline-ring flex items-center gap-2 p-0 pr-[3px] has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
          error && "border-critical",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <input
          id={field}
          type="number"
          inputMode={digits ? "decimal" : "numeric"}
          min={min === -Infinity ? undefined : min}
          max={max === Infinity ? undefined : max}
          step={step}
          disabled={disabled}
          value={draft ?? value}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${field}-note` : undefined}
          onChange={e => {
            const n = e.target.valueAsNumber;
            setDraft(e.target.value);
            if (n === tidy(n)) onChange(n);
          }}
          onBlur={settle}
          onKeyDown={e => e.key === "Enter" && settle()}
          // A wheel over a focused number field would change it by accident.
          onWheel={e => e.currentTarget.blur()}
          className="font-figure h-full w-0 min-w-0 flex-1 [appearance:textfield] rounded-md bg-transparent pl-3 outline-none disabled:cursor-not-allowed [&::-webkit-inner-spin-button]:appearance-none"
          {...props}
        />
        {unit && <span className="text-muted-foreground shrink-0 text-xs">{unit}</span>}
        <div className="flex shrink-0 gap-px">
          {([-1, 1] as const).map(by => (
            <button
              key={by}
              type="button"
              // The arrow keys do the same in the field, so Tab skips the buttons.
              tabIndex={-1}
              aria-label={by > 0 ? "Increase" : "Decrease"}
              disabled={disabled}
              aria-disabled={by > 0 ? value >= max : value <= min}
              onPointerDown={() => {
                repeated.current = false;
                setHeld(by);
              }}
              onPointerUp={() => setHeld(0)}
              onPointerLeave={() => setHeld(0)}
              onPointerCancel={() => setHeld(0)}
              onClick={e => (!repeated.current || !e.detail) && nudge(by)}
              className="text-muted-foreground bg-muted hover:bg-accent hover:text-foreground grid h-7 w-7 touch-manipulation place-items-center transition-colors first:rounded-l-sm last:rounded-r-sm disabled:pointer-events-none aria-disabled:opacity-40"
            >
              <PikaIcon icon={by > 0 ? PlusIcon : MinusIcon} size={14} aria-hidden />
            </button>
          ))}
        </div>
      </div>
      {note && (
        <p
          id={`${field}-note`}
          className={cn("mt-1.5 text-xs", error ? "text-critical-text" : "text-muted-foreground")}
        >
          {note}
        </p>
      )}
    </div>
  );
}
