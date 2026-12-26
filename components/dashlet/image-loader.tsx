"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const SIDE = 15;
/* A ring of squares. Each one lights up when the light that goes round reaches it. */
const squares = Array.from({ length: SIDE * SIDE }, (_, i) => {
  const x = (i % SIDE) - 7;
  const y = Math.floor(i / SIDE) - 7;
  const far = Math.hypot(x, y);
  return { x, y, far, turn: (Math.atan2(y, x) / Math.PI + 1) / 2 };
}).filter(s => s.far > 4.2 && s.far < 7.6);

export interface ImageLoaderProps extends React.ComponentProps<"figure"> {
  /** What is being made. It becomes the description of the picture. */
  label: string;
  /** The finished picture. While it is missing, the squares keep turning. */
  src?: string;
  /** Width by height, such as "4 / 3". */
  shape?: string;
}

/** The place of a picture that a model is still making. It counts the seconds, then shows the picture. */
export function ImageLoader({
  label,
  src,
  shape = "1 / 1",
  className,
  ...props
}: ImageLoaderProps) {
  const [seconds, setSeconds] = React.useState(0);
  const [ready, setReady] = React.useState<string>();
  const done = !!src && ready === src;
  React.useEffect(() => {
    if (done) return;
    const id = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => {
      clearInterval(id);
      setSeconds(0);
    };
  }, [done]);
  return (
    <figure className={cn("w-full max-w-72 text-[13px]", className)} {...props}>
      <div
        className="bg-card shadow-raised relative grid place-items-center overflow-hidden rounded-xl"
        style={{ aspectRatio: shape }}
      >
        <svg viewBox="-8 -8 16 16" className="text-primary h-3/5" aria-hidden>
          {!done &&
            squares.map(({ x, y, far, turn }) => (
              <rect
                key={`${x} ${y}`}
                x={x - 0.3}
                y={y - 0.3}
                width={0.6}
                height={0.6}
                rx={0.1}
                fill="currentColor"
                className="animate-pulse motion-reduce:animate-none"
                style={{
                  animationDelay: `${Math.round((turn + far / 40) * 1600) - 3200}ms`,
                  animationDuration: "1.6s",
                }}
              />
            ))}
        </svg>
        {src && (
          // eslint-disable-next-line @next/next/no-img-element -- works outside Next.js too
          <img
            src={src}
            alt={label}
            ref={img => {
              if (img?.complete && ready !== src) setReady(src);
            }}
            onLoad={() => setReady(src)}
            className={cn(
              "absolute inset-0 size-full object-cover transition-[clip-path,scale] duration-700 ease-out motion-reduce:transition-none",
              done ? "scale-100 [clip-path:circle(75%)]" : "scale-105 [clip-path:circle(0%)]",
            )}
          />
        )}
      </div>
      <figcaption className="mt-2.5 flex items-baseline justify-between gap-3 px-1">
        <span role="status" className="min-w-0 truncate font-medium">
          {done ? label : `Making “${label}”`}
        </span>
        {!done && (
          <span className="text-muted-foreground font-figure text-xs" aria-hidden>
            {seconds} s
          </span>
        )}
      </figcaption>
    </figure>
  );
}
