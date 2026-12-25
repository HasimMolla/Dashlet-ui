import { cn } from "@/lib/utils";
import { inkOn } from "@/lib/dashlet";
import { shade } from "@/components/dashlet/heatmap";

export interface CohortTableProps extends React.ComponentProps<"div"> {
  /** Names the table for screen readers. */
  label: string;
  /** One row per starting group. `kept` is the percent still active in each period. */
  cohorts: { label: string; size: number; kept: number[] }[];
  /** Heading of a period column, given its index. */
  period?: (i: number) => string;
  color?: string;
}

/** How many of each starting group are still around, month after month. */
export function CohortTable({
  label,
  cohorts,
  period = i => `M${i}`,
  color,
  className,
  ...props
}: CohortTableProps) {
  const width = Math.max(...cohorts.map(c => c.kept.length));
  const later = cohorts.flatMap(c => c.kept.slice(1));
  const lo = Math.min(...later);
  const hi = Math.max(...later);
  const mean = Array.from({ length: width }, (_, i) => {
    const has = cohorts.filter(c => c.kept[i] !== undefined);
    return has.reduce((a, c) => a + c.kept[i] * c.size, 0) / has.reduce((a, c) => a + c.size, 0);
  });
  const cell = (v: number | undefined, i: number) => {
    if (v === undefined) return <td key={i} />;
    const t = i ? (v - lo) / (hi - lo || 1) : 1;
    return (
      <td
        key={i}
        className="font-figure h-7 min-w-11 rounded-xs text-center text-[11px]"
        style={{
          background: i ? shade(t * 0.92, color) : "var(--muted)",
          color: i ? inkOn(shade(t * 0.92, color)) : undefined,
        }}
      >
        {Math.round(v)}%
      </td>
    );
  };
  return (
    <div className={cn("overflow-x-auto text-xs", className)} {...props}>
      <table className="w-full border-separate border-spacing-0.5">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="font-figure text-muted-foreground text-[10px]">
            <th scope="col" className="text-left font-normal">
              Started
            </th>
            <th scope="col" className="pr-2 text-right font-normal">
              People
            </th>
            {mean.map((_, i) => (
              <th key={i} scope="col" className="py-1 font-normal">
                {period(i)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cohorts.map(c => (
            <tr key={c.label}>
              <th scope="row" className="pr-2 text-left font-medium whitespace-nowrap">
                {c.label}
              </th>
              <td className="font-figure text-muted-foreground pr-2 text-right text-[11px]">
                {c.size.toLocaleString("en-US")}
              </td>
              {mean.map((_, i) => cell(c.kept[i], i))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={2} className="pt-1.5 text-left font-medium">
              Average
            </th>
            {mean.map((v, i) => (
              <td key={i} className="font-figure pt-1.5 text-center text-[11px] font-bold">
                {Math.round(v)}%
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
