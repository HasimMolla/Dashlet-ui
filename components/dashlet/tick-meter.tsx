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

/** A level shown as lit ticks on a ruler, like a VU meter. */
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
  const at = (v: number) => clamp((v / max) * 100, 0, 100);
  const lit =
    color ??
    (value >= criticalAt ? "var(--critical)" : value >= warnAt ? "var(--warn)" : "var(--chart-1)");
  const mask = "repeating-linear-gradient(90deg, #000 0 2px, transparent 2px 5px)";
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={valueText}
      className={cn("relative h-4 w-full", className)}
      {...props}
    >
      <div
        className="h-full w-full"
        style={{
          background: `linear-gradient(90deg, ${lit} ${at(value)}%, var(--input) ${at(value)}%)`,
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
