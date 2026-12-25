import { cn } from "@/lib/utils";
import { money, sum } from "@/lib/dashlet";

export interface LedgerProps extends React.ComponentProps<"div"> {
  /** Newest first. Money in is positive, money out is negative. */
  entries: {
    id: string;
    /** YYYY-MM-DD. Entries are grouped by it. */
    date: string;
    label: string;
    note?: string;
    amount: number;
    icon?: React.ReactNode;
    pending?: boolean;
  }[];
  /** Balance after the newest entry. Adds a closing balance to each day. */
  balance?: number;
  format?: (v: number) => string;
}

const day = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

/** Money in and out, grouped by day, with each day's closing balance. */
export function Ledger({
  entries,
  balance,
  format = v => money(v, 2),
  className,
  ...props
}: LedgerProps) {
  const days = [...new Set(entries.map(e => e.date))];
  return (
    <div className={cn("text-[13px]", className)} {...props}>
      {days.map(d => {
        const later = sum(entries.filter(e => e.date > d && !e.pending).map(e => e.amount));
        return (
          <section key={d}>
            <h4 className="bg-muted text-muted-foreground sticky top-0 z-10 flex justify-between border-b px-3.5 py-1.5 text-xs font-medium">
              {day.format(new Date(d))}
              {balance !== undefined && (
                <span className="font-figure">{format(balance - later)}</span>
              )}
            </h4>
            <ul>
              {entries
                .filter(e => e.date === d)
                .map(e => (
                  <li key={e.id} className="flex items-center gap-3 border-b px-3.5 py-2">
                    {e.icon && (
                      <span className="bg-muted grid size-8 shrink-0 place-items-center rounded-md [&_svg]:size-4">
                        {e.icon}
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="truncate font-medium">{e.label}</div>
                      <div className="text-muted-foreground truncate text-xs">
                        {e.pending && "Pending · "}
                        {e.note}
                      </div>
                    </div>
                    <span
                      className={cn(
                        "font-figure ml-auto text-[13px]",
                        e.amount > 0 && "text-good-text font-bold",
                        e.pending && "opacity-70",
                      )}
                    >
                      {e.amount > 0 && "+"}
                      {format(e.amount)}
                    </span>
                  </li>
                ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
