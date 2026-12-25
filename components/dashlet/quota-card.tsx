import { percent } from "@/lib/dashlet";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel, type PanelProps } from "@/components/dashlet/panel";
import { Progress } from "@/components/dashlet/progress";

export interface QuotaCardProps extends Omit<PanelProps, "children"> {
  items: { label: string; used: number; limit: number; note?: string }[];
  format?: (v: number) => string;
  /** Shares of the limit where the bar turns amber and red. */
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
      <ul className="space-y-5">
        {items.map(item => {
          const share = item.used / (item.limit || 1);
          const status = share >= criticalAt ? "critical" : share >= warnAt ? "warn" : undefined;
          return (
            <li key={item.label}>
              <div className="mb-2 flex items-baseline gap-2 text-[13px]">
                <span className="truncate font-medium">{item.label}</span>
                {item.note && (
                  <span className="text-muted-foreground min-w-0 shrink-[2] truncate text-xs">
                    {item.note}
                  </span>
                )}
                <span className="font-figure text-muted-foreground ml-auto flex shrink-0 items-center gap-1.5 text-xs">
                  {status && <Lamp status={status} className="[&_svg]:size-2.5" />}
                  <span>
                    <span className="text-foreground">{format(item.used)}</span> of{" "}
                    {format(item.limit)}
                  </span>
                </span>
              </div>
              <Progress
                aria-label={item.label}
                value={item.used}
                max={item.limit}
                status={status}
                format={() => `${percent(share * 100)} used`}
              />
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
