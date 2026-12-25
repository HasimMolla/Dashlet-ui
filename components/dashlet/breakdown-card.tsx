import { percent, sum } from "@/lib/dashlet";
import { seriesColor } from "@/components/dashlet/chart";
import { Delta, type DeltaProps } from "@/components/dashlet/delta";
import { Panel, type PanelProps } from "@/components/dashlet/panel";
import { SegmentBar } from "@/components/dashlet/segment-bar";

export interface BreakdownCardProps extends Omit<PanelProps, "children"> {
  /** Up to six parts, in the order you want them listed. */
  items: { label: string; value: number; delta?: number; color?: string }[];
  format?: (v: number) => string;
  good?: DeltaProps["good"];
}

/** A total, what it is made of, and which part moved. */
export function BreakdownCard({
  items,
  format = v => v.toLocaleString("en-US"),
  good,
  ...props
}: BreakdownCardProps) {
  const total = sum(items.map(i => i.value));
  return (
    <Panel {...props}>
      <div className="font-display text-[28px] leading-none font-medium tracking-tight tabular-nums">
        {format(total)}
      </div>
      <SegmentBar
        thin
        ordered
        label={String(props.title ?? "Breakdown")}
        data={items}
        format={format}
        className="mt-4 mb-1.5"
      />
      <ul className="text-[13px]">
        {items.map((item, i) => (
          <li
            key={item.label}
            className="flex items-center gap-2 border-b py-2 last:border-0 last:pb-0"
          >
            <span
              className="size-2 shrink-0 rounded-[2px]"
              style={{ background: seriesColor(item, i) }}
            />
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.delta !== undefined && (
              <Delta value={item.delta} good={good} className="text-xs [&_svg]:size-3" />
            )}
            <span className="font-figure min-w-16 text-right font-medium">
              {format(item.value)}
            </span>
            <span className="font-figure text-muted-foreground w-9 text-right text-xs">
              {percent((item.value / total) * 100)}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
