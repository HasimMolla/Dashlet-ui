import { cn } from "@/lib/utils";
import { clamp } from "@/lib/dashlet";
import { Lamp } from "@/components/dashlet/lamp";

export interface TankProps extends React.ComponentProps<"div"> {
  /** Printed under the level and read aloud. */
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

/** A level that people compare side by side: stock in each depot, fuel, a battery. */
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
  const status = value <= criticalBelow ? "critical" : value <= warnBelow ? "warn" : undefined;
  return (
    <div className={cn("w-16 text-center", className)} {...props}>
      <div
        role="meter"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuetext={format(value)}
        className="bg-foreground/6 relative h-28 overflow-hidden rounded-md"
      >
        <div
          className="absolute inset-x-0 bottom-0 rounded-t-xs transition-[height] duration-500 motion-reduce:transition-none"
          style={{
            height: `${clamp((value / (max || 1)) * 100, 0, 100)}%`,
            background: color ?? `var(--${status ?? "chart-1"})`,
          }}
        />
        {/* A quarter, a half and three quarters. */}
        <div
          className="absolute inset-0 bg-[linear-gradient(var(--card),var(--card)),linear-gradient(var(--card),var(--card)),linear-gradient(var(--card),var(--card))] bg-[size:100%_1px] bg-[position:0_25%,0_50%,0_75%] bg-no-repeat"
          aria-hidden
        />
      </div>
      <div className="font-display mt-2 flex items-center justify-center gap-1 text-[15px] leading-5 font-medium tracking-tight tabular-nums">
        {status && <Lamp status={status} className="[&_svg]:size-2.5" />}
        {format(value)}
      </div>
      <div className="text-muted-foreground truncate text-xs">{label}</div>
    </div>
  );
}
