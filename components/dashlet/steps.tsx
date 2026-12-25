import { PikaIcon } from "@pikaicons/react";
import { CheckTickCircleSolidIcon, MultipleCrossCancelCircleSolidIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";

export interface StepsProps extends React.ComponentProps<"ol"> {
  steps: { label: string; note?: string }[];
  /** Index of the step in progress. Use steps.length when all are done. */
  current: number;
  /** Mark the current step as failed. */
  failed?: boolean;
}

/** Where something is in a fixed sequence: an order, a release, an application. */
export function Steps({ steps, current, failed, className, ...props }: StepsProps) {
  return (
    <ol className={cn("flex text-xs", className)} {...props}>
      {steps.map((s, i) => {
        const done = i < current;
        const here = i === current;
        const broken = here && failed;
        return (
          <li
            key={s.label}
            aria-current={here ? "step" : undefined}
            className="min-w-0 flex-1 last:flex-none"
          >
            <div className="flex items-center">
              {done || broken ? (
                <PikaIcon
                  icon={broken ? MultipleCrossCancelCircleSolidIcon : CheckTickCircleSolidIcon}
                  size={24}
                  className={cn("-m-0.5 shrink-0", broken ? "text-critical-text" : "text-primary")}
                  aria-hidden
                />
              ) : (
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full border-[1.5px]",
                    here ? "border-primary" : "border-input",
                  )}
                >
                  {here && <span className="bg-primary size-2 rounded-full" />}
                </span>
              )}
              {i < steps.length - 1 && (
                <span
                  className={cn(
                    "mx-2 h-0.5 flex-1 rounded-full transition-colors duration-200",
                    done ? "bg-primary" : "bg-input",
                  )}
                />
              )}
            </div>
            <div
              className={cn(
                "mt-2 truncate pr-2",
                here ? "font-medium" : !done && "text-muted-foreground",
              )}
            >
              <span className="sr-only">
                {done ? "Done: " : here ? (failed ? "Failed: " : "In progress: ") : "Next: "}
              </span>
              {s.label}
            </div>
            {s.note && (
              <div className="font-figure text-muted-foreground truncate pr-2 text-[11px]">
                {s.note}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
