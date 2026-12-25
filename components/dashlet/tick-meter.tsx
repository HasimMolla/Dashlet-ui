import { cn } from "@/lib/utils";
import { clamp } from "@/lib/dashlet";

export interface TickMeterProps extends React.ComponentProps<"div"> {
  /** Names the meter for screen readers. */
  label: string;
  value: number;
  max?: number;
  /** Marks a goal on the scale. */
  target?: number;
  /** Values from which the meter turns amber, then red. */
  warnAt?: number;
  criticalAt?: number;
  /** Any CSS colour. Overrides the thresholds. */
  color?: string;
  /** Reads the value aloud with its unit. */
  valueText?: string;
}

/** How full something is, on a fine scale: storage, seats, a price between two limits. */
export function TickMeter({
  label,
  value,
  max = 100,
  target,
  warnAt = Infinity,
  criticalAt = Infinity,
  color,
  valueText,
  className,
  ...props
}: TickMeterProps) {
  const at = (v: number) => clamp((v / (max || 1)) * 100, 0, 100);
  const lit =
    color ??
    (value >= criticalAt ? "var(--critical)" : value >= warnAt ? "var(--warn)" : "var(--chart-1)");
  // The colour ends between two ticks, so there is never half a tick.
  const end = `round(${at(value)}%, 5px)`;
  const mask = "repeating-linear-gradient(90deg, #000 0 3px, transparent 3px 5px)";
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={valueText}
      className={cn("relative h-3 w-full", className)}
      {...props}
    >
      <div
        className="h-full w-full"
        style={{
          background: `linear-gradient(90deg, ${lit} ${end}, color-mix(in oklab, var(--foreground) 11%, transparent) ${end})`,
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      />
      {target !== undefined && (
        <span
          aria-hidden
          className="bg-foreground ring-card absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full ring-2"
          style={{ left: `${at(target)}%` }}
        />
      )}
    </div>
  );
}
