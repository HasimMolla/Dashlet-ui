import { percent } from "@/lib/dashlet";
import { Panel, type PanelProps } from "@/components/dashlet/panel";
import { TickMeter } from "@/components/dashlet/tick-meter";

export interface QuotaCardProps extends Omit<PanelProps, "children"> {
  items: { label: string; used: number; limit: number; note?: string }[];
  format?: (v: number) => string;
  /** Shares of the limit where the meter turns amber and red. */
  warnAt?: number;
  criticalAt?: number;
}

/** Limits and how close each one is. */
export function QuotaCard({
  items,
  format = v => v.toLocaleString("en-US"),
  warnAt = 0.8,
  criticalAt = 0.95,
  ...props
}: QuotaCardProps) {
  return (
    <Panel {...props}>
      <ul className="space-y-3.5">
        {items.map(item => (
          <li key={item.label}>
            <div className="mb-1.5 flex items-baseline gap-2 text-[13px]">
              <span className="truncate">{item.label}</span>
              {item.note && (
                <span className="text-muted-foreground truncate text-xs">{item.note}</span>
              )}
              <span className="font-figure ml-auto text-xs">
                {format(item.used)}
                <span className="text-muted-foreground"> / {format(item.limit)}</span>
              </span>
            </div>
            <TickMeter
              label={item.label}
              value={item.used}
              max={item.limit}
              warnAt={item.limit * warnAt}
              criticalAt={item.limit * criticalAt}
              valueText={`${percent((item.used / item.limit) * 100)} used`}
              className="h-3"
            />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
