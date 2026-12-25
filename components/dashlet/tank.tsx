import { cn } from "@/lib/utils";
import { clamp } from "@/lib/dashlet";

export interface TankProps extends React.ComponentProps<"div"> {
  /** Printed under the tank and read aloud. */
  label: string;
  value: number;
  max?: number;
  format?: (v: number) => string;
  /** Turn amber, then red, when the level drops to these values. */
  warnBelow?: number;
  criticalBelow?: number;
  /** Any CSS colour. Overrides the thresholds. */
  color?: string;
}

/** A level you can see at a glance: battery, fuel, water, stock. */
export function Tank({
  label,
  value,
  max = 100,
  format = v => `${v}%`,
  warnBelow = -Infinity,
  criticalBelow = -Infinity,
  color,
  className,
  ...props
}: TankProps) {
  const ink =
    color ??
    (value <= criticalBelow
      ? "var(--critical)"
      : value <= warnBelow
        ? "var(--warn)"
        : "var(--chart-1)");
  return (
    <div className={cn("w-16 text-center text-xs", className)} {...props}>
      <div
        role="meter"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuetext={format(value)}
        className="bg-muted relative h-28 overflow-hidden rounded-lg ring-1 ring-border ring-inset"
      >
        <div
          className="absolute inset-x-0 bottom-0 border-t-2 border-white/40 transition-[height] duration-700"
          style={{ height: `${clamp((value / max) * 100, 0, 100)}%`, background: ink }}
        />
        <div
          className="absolute inset-y-2 right-0 w-2 bg-[repeating-linear-gradient(0deg,var(--foreground)_0_1px,transparent_1px_12.4%)] opacity-50"
          aria-hidden
        />
        <span className="bg-card/90 font-figure absolute inset-x-0 top-1/2 mx-auto w-fit -translate-y-1/2 rounded-xs px-1 text-xs font-bold">
          {format(value)}
        </span>
      </div>
      <div className="text-muted-foreground mt-1.5 truncate">{label}</div>
    </div>
  );
}
