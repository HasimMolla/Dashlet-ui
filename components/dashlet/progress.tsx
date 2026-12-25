import * as React from "react";
import { cn } from "@/lib/utils";
import { clamp, percent, type Status } from "@/lib/dashlet";

const fills = {
  good: "bg-good",
  warn: "bg-warn",
  critical: "bg-critical",
  idle: "bg-muted-foreground",
};

export interface ProgressProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Shown above the bar. Leave it out only if you pass aria-label. */
  label?: React.ReactNode;
  /** How far the work is. Leave it out while nobody can know how long it takes. */
  value?: number;
  /** The value at the end. */
  max?: number;
  /** Text at the right of the label, for example "5 of 8". */
  format?: (value: number, max: number) => string;
  /** Draws this many steps side by side, for work that can be counted. */
  segments?: number;
  /** A line under the bar: what happens now, or how long it still takes. */
  hint?: React.ReactNode;
  /** Colours the bar. Say the same in the label or the hint. */
  status?: Status;
}

/** How much of a job is done: one bar, countable steps, or a moving bar while the end is unknown. */
export function Progress({
  label,
  value,
  max = 100,
  format = (v, m) => percent((v / m) * 100),
  segments = 1,
  hint,
  status,
  className,
  ...props
}: ProgressProps) {
  const id = React.useId();
  const known = value !== undefined;
  const share = known ? clamp(value / (max || 1), 0, 1) : 0;
  const fill = status ? fills[status] : "bg-primary";
  return (
    <div
      role="progressbar"
      aria-labelledby={label ? id : undefined}
      aria-describedby={hint ? `${id}-hint` : undefined}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={known ? format(value, max) : undefined}
      className={cn("w-full min-w-0 text-[13px]", className)}
      {...props}
    >
      {label && (
        <div className="mb-2 flex items-baseline gap-3">
          <span id={id} className="min-w-0 flex-1 truncate font-medium">
            {label}
          </span>
          {known && (
            <span className="text-muted-foreground font-figure text-xs">{format(value, max)}</span>
          )}
        </div>
      )}
      <div className="flex gap-1">
        {Array.from({ length: segments }, (_, i) => (
          <span key={i} className="bg-foreground/8 h-1.5 flex-1 overflow-hidden rounded-full">
            {known ? (
              <span
                className={cn(
                  "block h-full rounded-full transition-[width] duration-250 motion-reduce:transition-none",
                  fill,
                )}
                style={{ width: `${clamp(share * segments - i, 0, 1) * 100}%` }}
              />
            ) : (
              <span
                className={cn(
                  "animate-sweep block h-full [mask-image:linear-gradient(90deg,transparent_30%,#000_50%,transparent_70%)] [mask-size:200%_100%] motion-reduce:animate-none motion-reduce:[mask-image:none] motion-reduce:opacity-50",
                  fill,
                )}
              />
            )}
          </span>
        ))}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-muted-foreground mt-2 text-xs">
          {hint}
        </p>
      )}
    </div>
  );
}
