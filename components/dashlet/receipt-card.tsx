import { cn } from "@/lib/utils";
import { money, sum } from "@/lib/dashlet";

export interface ReceiptCardProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Shop or company name. */
  title: React.ReactNode;
  /** Date, number, till: small lines under the name. */
  meta?: React.ReactNode;
  items: { label: string; amount: number; quantity?: number }[];
  /** Lines between the items and the total, such as tax or a discount. */
  extras?: { label: string; amount: number }[];
  totalLabel?: string;
  format?: (v: number) => string;
}

/** An order as the paper that came with it, torn off at the bottom. */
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
      className={cn("w-full max-w-72 drop-shadow-[0_1px_1.5px_rgb(0_0_0/0.16)]", className)}
      {...props}
    >
      <div className="bg-card px-5 pt-5 pb-7 text-[13px] [mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_bottom/12px_51%_repeat-x,linear-gradient(#000_0_0)_top/100%_50%_no-repeat]">
        <div className="text-center">
          <div className="font-display text-base font-medium">{title}</div>
          {meta && <div className="text-muted-foreground mt-0.5 text-xs">{meta}</div>}
        </div>
        <dl className="mt-4 border-t border-dashed pt-2">
          {items.map(i => (
            <div key={i.label} className="flex gap-3 py-1">
              <dt className="min-w-0 flex-1 truncate">
                {i.quantity !== undefined && (
                  <span className="text-muted-foreground font-figure mr-2">{i.quantity}×</span>
                )}
                {i.label}
              </dt>
              <dd className="font-figure">{format(i.amount)}</dd>
            </div>
          ))}
          {extras.map((e, i) => (
            <div
              key={e.label}
              className={cn(
                "text-muted-foreground flex gap-3 py-1",
                !i && "mt-1 border-t border-dashed pt-2",
              )}
            >
              <dt className="flex-1">{e.label}</dt>
              <dd className="font-figure">{format(e.amount)}</dd>
            </div>
          ))}
          <div className="font-display mt-1 flex items-baseline gap-3 border-t border-dashed pt-2.5 text-lg font-medium">
            <dt className="flex-1">{totalLabel}</dt>
            <dd className="font-figure">{format(total)}</dd>
          </div>
        </dl>
        {children && <div className="mt-3">{children}</div>}
      </div>
    </div>
  );
}
