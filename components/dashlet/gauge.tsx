import { cn } from "@/lib/utils";
import { arcPath, clamp, polar, scale } from "@/lib/dashlet";

const START = -120;
const END = 120;

export interface GaugeProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Names the gauge for screen readers. */
  label: string;
  value: number;
  min?: number;
  max?: number;
  /** Coloured bands around the rim, each running up to `to`. The one with the value stands out. */
  zones?: { to: number; color: string }[];
  /** Formats the reading in the middle and both ends of the scale. */
  format?: (v: number) => string;
  /** Unit or note under the reading. */
  caption?: string;
}

/** One reading on its scale, for a pressure, a load or a score. Zones show where it should be. */
export function Gauge({
  label,
  value,
  min = 0,
  max = 100,
  zones,
  format = v => String(v),
  caption,
  className,
  ...props
}: GaugeProps) {
  const angle = scale(min, max, START, END);
  const at = angle(clamp(value, min, max));
  const inside = zones?.findIndex(z => value <= z.to) ?? 0;
  const arc = { fill: "none", strokeWidth: 9 };
  const [x1, y1] = polar(100, 100, 82, 0);
  const [x2, y2] = polar(100, 100, 100, 0);
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={`${format(value)}${caption ? ` ${caption}` : ""}`}
      className={cn("relative mx-auto w-full max-w-56", className)}
      {...props}
    >
      <svg viewBox="0 0 200 150" className="block w-full overflow-visible" aria-hidden>
        {zones ? (
          <>
            {zones.map((z, i) => (
              <path
                key={i}
                d={arcPath(
                  100,
                  100,
                  91,
                  angle(i ? zones[i - 1].to : min) + (i ? 1.2 : 0),
                  angle(z.to),
                )}
                stroke={z.color}
                opacity={i === inside ? 1 : 0.28}
                {...arc}
              />
            ))}
            <g
              className="origin-[100px_100px] rotate-(--at) transition-[rotate] duration-500 motion-reduce:transition-none"
              style={{ "--at": `${at}deg` } as React.CSSProperties}
              strokeLinecap="round"
            >
              <line {...{ x1, y1, x2, y2 }} strokeWidth={9} className="stroke-card" />
              <line {...{ x1, y1, x2, y2 }} strokeWidth={4} className="stroke-foreground" />
            </g>
          </>
        ) : (
          <>
            <path
              d={arcPath(100, 100, 91, START, END)}
              className="stroke-foreground/8"
              strokeLinecap="round"
              {...arc}
            />
            {value > min && (
              <path
                d={arcPath(100, 100, 91, START, END)}
                pathLength={100}
                strokeDasharray={`${((at - START) / (END - START)) * 100} 200`}
                className="stroke-chart-1 transition-[stroke-dasharray] duration-500 motion-reduce:transition-none"
                strokeLinecap="round"
                {...arc}
              />
            )}
          </>
        )}
      </svg>
      <div className="absolute inset-x-0 top-[40%] text-center">
        <div className="font-display text-[28px] leading-none font-medium tracking-tight tabular-nums">
          {format(value)}
        </div>
        {caption && <div className="text-muted-foreground mt-1.5 text-xs">{caption}</div>}
      </div>
      <div className="text-muted-foreground font-figure flex justify-between px-[6%] pt-1 text-[11px]">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
}
