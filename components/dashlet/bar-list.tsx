import { cn } from "@/lib/utils";
import { percent, sum } from "@/lib/dashlet";

export interface BarListProps extends React.ComponentProps<"ul"> {
  items: {
    label: string;
    value: number;
    /** Makes the name a link. */
    href?: string;
    /** A logo, flag or avatar before the name. */
    icon?: React.ReactNode;
  }[];
  format?: (v: number) => string;
  /** Any CSS colour. One hue, because length already shows the amount. */
  color?: string;
  /** Print each item's share of the total as well. */
  share?: boolean;
}

/** A ranked list: top pages, best sellers, biggest accounts. */
export function BarList({
  items,
  format = v => v.toLocaleString("en-US"),
  color = "var(--chart-1)",
  share,
  className,
  ...props
}: BarListProps) {
  const most = Math.max(...items.map(i => i.value), 1);
  const total = sum(items.map(i => i.value));
  return (
    <ul className={cn("space-y-2.5", className)} {...props}>
      {items.map(item => (
        <li key={item.label}>
          <div className="mb-1 flex items-baseline gap-2 text-[13px]">
            {item.icon}
            {item.href ? (
              <a href={item.href} className="truncate hover:underline">
                {item.label}
              </a>
            ) : (
              <span className="truncate">{item.label}</span>
            )}
            <span className="font-figure ml-auto text-xs">{format(item.value)}</span>
            {share && (
              <span className="font-figure text-muted-foreground w-9 text-right text-xs">
                {percent((item.value / total) * 100)}
              </span>
            )}
          </div>
          <div className="bg-muted h-1.5 rounded-r-sm">
            <div
              className="h-full rounded-r-sm"
              style={{ width: `${(item.value / most) * 100}%`, background: color }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
