import { PikaIcon } from "@pikaicons/react";
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";

export interface DeltaProps extends React.ComponentProps<"span"> {
  /** Change since the last period. The sign sets the arrow. */
  value: number;
  /** Which direction is good news. Use "down" for churn, cost or latency, "neither" when it is only a fact. */
  good?: "up" | "down" | "neither";
  /** Text after the number. */
  suffix?: string;
  digits?: number;
}

/** A change since the last period. The colour says whether it is good news; bad news also has a frame around the arrow. */
export function Delta({
  value,
  good = "up",
  suffix = "%",
  digits = 1,
  className,
  ...props
}: DeltaProps) {
  const flat = Number(value.toFixed(digits)) === 0;
  const plain = flat || good === "neither";
  const better = value > 0 === (good === "up");
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap",
        plain ? "text-muted-foreground" : better ? "text-good-text" : "text-critical-text",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "grid size-[1.25em] shrink-0 place-items-center rounded-xs",
          !plain &&
            (better ? "bg-good/15" : "bg-critical/12 ring-critical-text/50 ring-1 ring-inset"),
        )}
      >
        <PikaIcon
          icon={flat ? MinusIcon : value > 0 ? ArrowUpIcon : ArrowDownIcon}
          size="0.95em"
          strokeWidth={2.5}
          aria-hidden
        />
      </span>
      <span className="sr-only">
        {flat
          ? "no change"
          : `${value > 0 ? "up" : "down"}${plain ? "" : better ? ", better" : ", worse"}`}
      </span>
      {Math.abs(value).toFixed(digits)}
      {suffix}
    </span>
  );
}
