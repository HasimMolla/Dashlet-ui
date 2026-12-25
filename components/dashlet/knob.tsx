"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { arcPath, clamp, polar, scale } from "@/lib/dashlet";

export interface KnobProps {
  /** Printed under the knob and read aloud. */
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Named positions, such as ["1D", "1W", "1M"]. The value is then the index. */
  marks?: string[];
  format?: (v: number) => string;
  className?: string;
}

/** A rotary dial. Drag it up or down, or use the arrow keys. */
export function Knob({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  marks,
  format = String,
  className,
}: KnobProps) {
  const lo = marks ? 0 : min;
  const hi = marks ? marks.length - 1 : max;
  const by = marks ? 1 : step;
  const grab = React.useRef<{ y: number; v: number } | null>(null);
  const angle = scale(lo, hi, -135, 135);
  const text = marks ? marks[value] : format(value);
  const count = marks ? marks.length : 28;
  const turn = (e: React.PointerEvent) => {
    if (!grab.current) return;
    const raw = grab.current.v + ((grab.current.y - e.clientY) / 130) * (hi - lo);
    const next = clamp(Number((lo + Math.round((raw - lo) / by) * by).toFixed(6)), lo, hi);
    if (next !== value) onChange(next);
  };
  return (
    <label
      className={cn(
        "group inline-flex w-24 flex-col items-center gap-1 text-center text-xs select-none",
        className,
      )}
    >
      <input
        type="range"
        className="sr-only"
        min={lo}
        max={hi}
        step={by}
        value={value}
        aria-label={label}
        aria-valuetext={text}
        onChange={e => onChange(Number(e.target.value))}
      />
      <svg
        viewBox="0 0 100 100"
        className="group-has-focus-visible:outline-ring w-full cursor-ns-resize touch-none rounded-full group-has-focus-visible:outline-2"
        aria-hidden
        onPointerDown={e => {
          e.currentTarget.setPointerCapture(e.pointerId);
          grab.current = { y: e.clientY, v: value };
        }}
        onPointerMove={turn}
        onPointerUp={() => (grab.current = null)}
        onPointerCancel={() => (grab.current = null)}
      >
        {Array.from({ length: count }, (_, i) => {
          const a = -135 + (i / (count - 1)) * 270;
          const lit = a <= angle(value) + 0.1;
          const [x1, y1] = polar(50, 50, 46, a);
          const [x2, y2] = polar(50, 50, 40, a);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              strokeWidth={marks ? 3 : 2}
              strokeLinecap="round"
              stroke={lit ? "var(--chart-1)" : "var(--input)"}
            />
          );
        })}
        <circle cx={50} cy={52} r={33} className="fill-black/20" />
        <circle cx={50} cy={50} r={33} className="fill-tray" />
        <path
          d={arcPath(50, 50, 31.5, -70, 70)}
          fill="none"
          className="stroke-[light-dark(rgb(255_255_255/0.5),rgb(255_255_255/0.15))]"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <circle cx={50} cy={50} r={26} className="fill-card" />
        <g
          className="origin-center transition-transform duration-75"
          style={{ transform: `rotate(${angle(value)}deg)` }}
        >
          <rect x={47.5} y={19} width={5} height={15} rx={2.5} className="fill-foreground" />
        </g>
        <text
          x={50}
          y={51}
          dy="0.35em"
          textAnchor="middle"
          className="fill-foreground font-figure text-[13px] font-bold"
        >
          {text}
        </text>
      </svg>
      <span className="text-muted-foreground">{label}</span>
    </label>
  );
}
