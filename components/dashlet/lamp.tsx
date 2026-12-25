import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";

const shapes: Record<Status, { d: string; fill: string; word: string }> = {
  good: {
    d: "M6 1.5a4.5 4.5 0 1 1 0 9a4.5 4.5 0 0 1 0-9Z",
    fill: "fill-good",
    word: "Good",
  },
  warn: {
    d: "M5.13 1.9a1 1 0 0 1 1.74 0l4 7.1a1 1 0 0 1-.87 1.5H2a1 1 0 0 1-.87-1.5Z",
    fill: "fill-warn",
    word: "Warning",
  },
  critical: {
    d: "M5.3 1.2a1 1 0 0 1 1.4 0l4.1 4.1a1 1 0 0 1 0 1.4l-4.1 4.1a1 1 0 0 1-1.4 0L1.2 6.7a1 1 0 0 1 0-1.4Z",
    fill: "fill-critical",
    word: "Critical",
  },
  idle: {
    d: "M6 2.25a3.75 3.75 0 1 1 0 7.5a3.75 3.75 0 0 1 0-7.5Z",
    fill: "fill-none stroke-muted-foreground stroke-[1.5]",
    word: "Idle",
  },
};

export interface LampProps extends React.ComponentProps<"span"> {
  /** Each status has its own shape, so it still reads without colour. */
  status: Status;
  /** Pulse, for something that is happening right now. */
  live?: boolean;
  /** Text beside the lamp. Without it, the status word is read aloud. */
  children?: React.ReactNode;
}

/** A status light: circle, triangle, diamond or empty ring. */
export function Lamp({ status, live, className, children, ...props }: LampProps) {
  const s = shapes[status];
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 text-[13px] whitespace-nowrap", className)}
      {...props}
    >
      <svg viewBox="0 0 12 12" className="size-3 shrink-0" aria-hidden>
        <path d={s.d} className={cn(s.fill, live && "animate-pulse motion-reduce:animate-none")} />
      </svg>
      {children ?? <span className="sr-only">{s.word}</span>}
    </span>
  );
}
