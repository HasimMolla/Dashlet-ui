import { cn } from "@/lib/utils";

/* Each square of the 3 × 3 field waits its turn: the numbers are steps of 120 ms. */
const orders = {
  think: [0, 3, 6, 5, 2, 7, 1, 4, 8],
  search: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  read: [0, 0, 0, 3, 3, 3, 6, 6, 6],
  write: [0, 3, 6, 0, 3, 6, 0, 3, 6],
  wait: [0, 1, 2, 7, 8, 3, 6, 5, 4],
};

export interface ThinkingProps extends React.ComponentProps<"span"> {
  /** What the agent is busy with. Every kind of work has its own rhythm. */
  doing?: keyof typeof orders;
  /** The work in words, such as "Reading 14 invoices". Read aloud when it changes. */
  children: React.ReactNode;
  /** How long it has been going on, such as "8 s". */
  time?: string;
}

/** One line that says what an agent is doing right now, with squares that keep moving while it works. */
export function Thinking({ doing = "think", children, time, className, ...props }: ThinkingProps) {
  return (
    <span
      role="status"
      className={cn("inline-flex items-center gap-2.5 text-[13px]", className)}
      {...props}
    >
      <span className="text-primary grid size-4 shrink-0 grid-cols-3 gap-px" aria-hidden>
        {orders[doing].map((step, i) => (
          <span
            key={i}
            className="animate-pulse rounded-[1px] bg-current motion-reduce:animate-none"
            style={{ animationDelay: `${step * 120 - 2000}ms`, animationDuration: "1.1s" }}
          />
        ))}
      </span>
      <span className="font-medium">{children}</span>
      {time && (
        <span className="text-muted-foreground font-figure text-xs" aria-hidden>
          {time}
        </span>
      )}
    </span>
  );
}
