import { cn } from "@/lib/utils";

export interface StepsProps extends React.ComponentProps<"ol"> {
  steps: { label: string; note?: string }[];
  /** Index of the step in progress. Use steps.length when all are done. */
  current: number;
  /** Mark the current step as failed. */
  failed?: boolean;
}

/** Where something is in a fixed sequence: an order, a deploy, an application. */
export function Steps({ steps, current, failed, className, ...props }: StepsProps) {
  return (
    <ol className={cn("grid auto-cols-fr grid-flow-col gap-1.5 text-xs", className)} {...props}>
      {steps.map((s, i) => {
        const done = i < current;
        const here = i === current;
        return (
          <li key={s.label} aria-current={here ? "step" : undefined} className="min-w-0">
            <div
              className={cn(
                "h-2 rounded-xs",
                done
                  ? "bg-chart-1"
                  : here
                    ? failed
                      ? "bg-critical"
                      : "bg-[repeating-linear-gradient(90deg,var(--chart-1)_0_2px,var(--input)_2px_5px)]"
                    : "bg-input",
              )}
            />
            <div
              className={cn(
                "mt-1.5 truncate",
                here ? "font-medium" : !done && "text-muted-foreground",
              )}
            >
              <span className="sr-only">
                {done ? "Done: " : here ? (failed ? "Failed: " : "In progress: ") : "Next: "}
              </span>
              {s.label}
            </div>
            {s.note && (
              <div className="font-figure text-muted-foreground truncate text-[10px]">{s.note}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
