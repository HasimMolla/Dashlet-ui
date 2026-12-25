import { cn } from "@/lib/utils";

export interface DotTextProps extends React.ComponentProps<"svg"> {
  text: string;
  /** Keeps the digits as wide as each other in fonts that are not monospaced. */
  even?: boolean;
}

/** One line of text that takes its size from the height you give it. Give the text to screen readers yourself. */
export function DotText({ text, even, className, ...props }: DotTextProps) {
  // Every character of a monospaced font is 0.6 of the size, so the width is known in advance.
  const width = Math.max(1, [...text].length) * 6;
  return (
    <svg
      viewBox={`0 0 ${width} 9`}
      className={cn("fill-foreground block overflow-visible", className)}
      aria-hidden
      {...props}
    >
      <text
        y={8}
        fontSize={10}
        textLength={width}
        className={cn("font-mono font-medium whitespace-pre", even && "tabular-nums")}
      >
        {text}
      </text>
    </svg>
  );
}

export interface ReadoutProps extends Omit<React.ComponentProps<"div">, "children"> {
  value: string;
  /** What the number is, for screen readers. */
  label?: string;
  /** Pad to this many characters so the display does not change width. */
  chars?: number;
  /** Height and other classes for the text. */
  dotClassName?: string;
}

/** A figure on a quiet plate that keeps its width while it changes: a clock, a queue, a counter on a wall screen. */
export function Readout({
  value,
  label,
  chars = 0,
  className,
  dotClassName,
  ...props
}: ReadoutProps) {
  return (
    <div
      role="img"
      aria-label={label ? `${label}: ${value}` : value}
      className={cn("bg-muted inline-flex w-fit max-w-full rounded-md px-3 py-2", className)}
      {...props}
    >
      <DotText text={value.padStart(chars)} className={cn("h-6 w-auto max-w-full", dotClassName)} />
    </div>
  );
}
