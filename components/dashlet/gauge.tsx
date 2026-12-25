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
  /** Coloured bands around the rim, each running up to `to`. */
  zones?: { to: number; color: string }[];
  /** Formats the reading under the needle. */
  format?: (v: number) => string;
  /** Unit or note under the reading. */
  caption?: string;
}

/** A dial with a needle. The needle sweeps in from zero, like an ignition check. */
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
  const bands = zones ?? [{ to: max, color: "var(--input)" }];
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={`${format(value)}${caption ? ` ${caption}` : ""}`}
      className={cn("mx-auto w-full max-w-60", className)}
      {...props}
    >
      <svg viewBox="0 0 200 158" className="block w-full" aria-hidden>
        {bands.map((z, i) => {
          const from = angle(i ? bands[i - 1].to : min);
          return (
            <path
              key={i}
              d={arcPath(100, 100, 92, from + (i ? 1.5 : 0), angle(z.to))}
              fill="none"
              stroke={z.color}
              strokeWidth={5}
            />
          );
        })}
        {Array.from({ length: 41 }, (_, i) => {
          const a = START + (i / 40) * (END - START);
          const major = i % 5 === 0;
          const [x1, y1] = polar(100, 100, 84, a);
          const [x2, y2] = polar(100, 100, major ? 74 : 79, a);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              strokeWidth={major ? 2 : 1}
              className={major ? "stroke-foreground" : "stroke-muted-foreground/60"}
            />
          );
        })}
        {[min, (min + max) / 2, max].map((v, i) => {
          const [x, y] = polar(100, 100, 62, angle(v));
          return (
            <text
              key={i}
              x={x}
              y={y}
              dy="0.35em"
              textAnchor="middle"
              className="fill-muted-foreground font-figure text-[9px]"
            >
              {v}
            </text>
          );
        })}
        <g
          className="origin-[100px_100px] rotate-(--at) transition-[rotate] duration-1000 ease-[cubic-bezier(.3,1.3,.5,1)] motion-reduce:transition-none starting:-rotate-120"
          style={{ "--at": `${at}deg` } as React.CSSProperties}
        >
          <path d="M98 108L99.2 26h1.6L102 108Z" className="fill-foreground" />
          <circle cx={100} cy={100} r={9} className="fill-foreground" />
          <circle cx={100} cy={100} r={3} className="fill-card" />
        </g>
        <text
          x={100}
          y={138}
          textAnchor="middle"
          className="fill-foreground text-[24px] font-medium tracking-tight"
        >
          {format(value)}
        </text>
        {caption && (
          <text x={100} y={153} textAnchor="middle" className="fill-muted-foreground text-[11px]">
            {caption}
          </text>
        )}
      </svg>
    </div>
  );
}
