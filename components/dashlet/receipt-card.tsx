import { cn } from "@/lib/utils";
import { money, sum } from "@/lib/dashlet";

export interface ReceiptCardProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Customer, shop or order number. */
  title: React.ReactNode;
  /** Date, number, till: a small line under the name. */
  meta?: React.ReactNode;
  items: { label: string; amount: number; quantity?: number }[];
  /** Lines between the items and the total, such as tax or a discount. */
  extras?: { label: string; amount: number }[];
  totalLabel?: string;
  format?: (v: number) => string;
}

/** One order, line by line, with the total worked out from the lines. */
export function ReceiptCard({
  title,
  meta,
  items,
  extras = [],
  totalLabel = "Total",
  format = v => money(v, 2),
  className,
  children,
  ...props
}: ReceiptCardProps) {
  const total = sum([...items, ...extras].map(i => i.amount));
  return (
    <div
      className={cn("bg-card shadow-raised w-full max-w-80 rounded-lg p-4 text-[13px]", className)}
      {...props}
    >
      <div className="font-medium">{title}</div>
      {meta && <div className="text-muted-foreground mt-0.5 text-xs">{meta}</div>}
      <dl className="mt-3 border-t pt-2">
        {items.map(i => (
          <div key={i.label} className="flex gap-3 py-1">
            <dt className="min-w-0 flex-1 truncate">
              {i.label}
              {i.quantity !== undefined && (
                <span className="text-muted-foreground font-figure"> × {i.quantity}</span>
              )}
            </dt>
            <dd className="font-figure">{format(i.amount)}</dd>
          </div>
        ))}
        {extras.map((e, i) => (
          <div
            key={e.label}
            className={cn("text-muted-foreground flex gap-3 py-1", !i && "mt-2 border-t pt-2.5")}
          >
            <dt className="flex-1">{e.label}</dt>
            <dd className="font-figure">{format(e.amount)}</dd>
          </div>
        ))}
        <div className="mt-2 flex items-baseline gap-3 border-t pt-3 font-medium">
          <dt className="flex-1">{totalLabel}</dt>
          <dd className="font-display text-lg leading-none tracking-tight tabular-nums">
            {format(total)}
          </dd>
        </div>
      </dl>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
