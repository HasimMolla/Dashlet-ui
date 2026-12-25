import { cn } from "@/lib/utils";
import { Panel, type PanelProps } from "@/components/dashlet/panel";

export interface CompareCardProps extends Omit<PanelProps, "title" | "children"> {
  label: string;
  /** The two sides. The first one takes the main colour. */
  sides: readonly [
    { label: string; value: number; note?: React.ReactNode },
    { label: string; value: number; note?: React.ReactNode },
  ];
  format?: (v: number) => string;
}

/** Two amounts that belong together, on one bar: in and out, new and returning, won and lost. */
export function CompareCard({
  label,
  sides,
  format = v => v.toLocaleString("en-US"),
  ...props
}: CompareCardProps) {
  const total = sides[0].value + sides[1].value || 1;
  return (
    <Panel title={label} {...props}>
      <div className="flex justify-between gap-4">
        {sides.map((s, i) => (
          <div key={s.label} className={cn("min-w-0", i && "text-right")}>
            <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <span
                className={cn(
                  "size-2 rounded-[2px]",
                  i ? "bg-foreground/25 order-last" : "bg-chart-1",
                )}
              />
              {s.label}
            </div>
            <div className="font-display mt-1.5 text-2xl leading-none font-medium tracking-tight tabular-nums">
              {format(s.value)}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex h-2.5 gap-0.5" aria-hidden>
        <span
          className="bg-chart-1 rounded-l-full rounded-r-xs"
          style={{ width: `${(sides[0].value / total) * 100}%` }}
        />
        <span className="bg-foreground/15 min-w-0 flex-1 rounded-l-xs rounded-r-full" />
      </div>
      {(sides[0].note || sides[1].note) && (
        <div className="text-muted-foreground mt-2.5 flex justify-between gap-4 text-xs">
          <span>{sides[0].note}</span>
          <span className="text-right">{sides[1].note}</span>
        </div>
      )}
    </Panel>
  );
}
