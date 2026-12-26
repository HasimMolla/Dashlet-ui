import * as React from "react";
import { cn } from "@/lib/utils";
import { areaPath, linePath, scale, type Point } from "@/lib/dashlet";

export interface SparklineProps extends Omit<React.ComponentProps<"svg">, "values" | "fill"> {
  values: number[];
  /** "bars" suits counts per period; "line" suits a level that moves. */
  type?: "line" | "bars";
  /** Any CSS colour. */
  color?: string;
  /** Shade the area below the line. */
  fill?: boolean;
  /** A fading area from edge to edge, for the bottom of a card. */
  wash?: boolean;
}

/** A word-sized trend. Decorative by default: print the number beside it. */
export function Sparkline({
  values,
  type = "line",
  color = "var(--chart-1)",
  fill,
  wash,
  className,
  ...props
}: SparklineProps) {
  const id = React.useId();
  if (!values.length) return null;
  const w = 100;
  const h = 32;
  const lo = Math.min(...values, type === "bars" ? 0 : Infinity);
  const sy = scale(lo, Math.max(...values), h - 3, 3);
  const last = values.length - 1;
  const pts = values.map((v, i): Point => [(i / (last || 1)) * w, sy(v)]);
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      aria-hidden
      className={cn("block h-8 w-24 overflow-visible", className)}
      {...props}
    >
      {type === "bars" ? (
        values.map((v, i) => {
          const slot = w / values.length;
          return (
            <rect
              key={i}
              x={i * slot + slot * 0.15}
              width={slot * 0.7}
              y={sy(v)}
              height={Math.max(1, h - sy(v))}
              fill={color}
              opacity={i === last ? 1 : 0.35}
            />
          );
        })
      ) : (
        <>
          {wash && (
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop stopColor={color} stopOpacity={0.28} />
              <stop offset="1" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          )}
          {(fill || wash) && (
            <path
              d={areaPath(pts, h)}
              fill={wash ? `url(#${id})` : color}
              opacity={wash ? 1 : 0.12}
            />
          )}
          <path
            d={linePath(pts)}
            fill="none"
            stroke={color}
            strokeWidth={1.75}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          {!wash && (
            <path
              d={`M${pts[last][0]},${pts[last][1]}h.01`}
              stroke={color}
              strokeWidth={6}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </>
      )}
    </svg>
  );
}
