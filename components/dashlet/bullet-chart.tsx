import { cn } from "@/lib/utils";
import { clamp } from "@/lib/dashlet";

export interface BulletChartProps extends React.ComponentProps<"div"> {
  items: {
    label: string;
    value: number;
    /** Where it should be. Drawn as the upright mark. */
    target: number;
    /** End of the scale. Defaults to a little past the larger number. */
    max?: number;
    /** Ends of the "poor" and "fair" bands. */
    ranges?: [number, number];
    note?: string;
  }[];
  format?: (v: number) => string;
}

/** Actual against target, many rows at a time, in the space of a list. */
export function BulletChart({ items, format = String, className, ...props }: BulletChartProps) {
  return (
    <div className={cn("space-y-3.5", className)} {...props}>
      {items.map(item => {
        const max = item.max ?? Math.max(item.value, item.target) * 1.15;
        const at = (v: number) => `${clamp((v / max) * 100, 0, 100)}%`;
        const [poor, fair] = item.ranges ?? [item.target * 0.6, item.target * 0.85];
        const short = item.value < item.target;
        return (
          <div key={item.label}>
            <div className="mb-1.5 flex items-baseline gap-2 text-[13px]">
              <span className="truncate">{item.label}</span>
              {item.note && (
                <span className="text-muted-foreground truncate text-xs">{item.note}</span>
              )}
              <span className="font-figure ml-auto text-xs">
                {format(item.value)}
                <span className="text-muted-foreground"> / {format(item.target)}</span>
              </span>
            </div>
            <div
              role="meter"
              aria-label={item.label}
              aria-valuenow={item.value}
              aria-valuemin={0}
              aria-valuemax={max}
              aria-valuetext={`${format(item.value)}, target ${format(item.target)}`}
              className="relative h-5 rounded-xs"
              style={{
                background: `linear-gradient(90deg, color-mix(in oklab, var(--input) 75%, var(--card)) ${at(poor)}, color-mix(in oklab, var(--input) 42%, var(--card)) ${at(poor)} ${at(fair)}, color-mix(in oklab, var(--input) 18%, var(--card)) ${at(fair)})`,
              }}
            >
              <div
                className="absolute inset-y-1.5 left-0 rounded-r-xs"
                style={{
                  width: at(item.value),
                  background: short ? "var(--chart-2)" : "var(--chart-1)",
                }}
              />
              <div
                className="bg-foreground absolute inset-y-0.5 w-[3px] -translate-x-1/2"
                style={{ left: at(item.target) }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
