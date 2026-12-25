import { percent } from "@/lib/dashlet";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel, type PanelProps } from "@/components/dashlet/panel";
import { TickMeter } from "@/components/dashlet/tick-meter";

export interface GoalCardProps extends Omit<PanelProps, "title" | "children"> {
  label: string;
  value: number;
  target: number;
  /** Share of the period that has passed, from 0 to 1. Sets the pace mark. */
  elapsed: number;
  /** Use "down" for a budget, where getting there early is bad news. */
  good?: "up" | "down";
  format?: (v: number) => string;
}

/** Progress to a goal against the clock: not only how far, but whether it is fast enough. */
export function GoalCard({
  label,
  value,
  target,
  elapsed,
  good = "up",
  format = v => v.toLocaleString("en-US"),
  ...props
}: GoalCardProps) {
  const pace = target * elapsed;
  const gap = value - pace;
  const short = good === "up" ? -gap / pace : gap / pace;
  const status = short <= 0 ? "good" : short <= 0.1 ? "warn" : "critical";
  const [over, under] = good === "up" ? ["ahead of", "behind"] : ["over", "under"];
  return (
    <Panel title={label} {...props}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 whitespace-nowrap">
        <span className="text-[28px] leading-none font-medium tracking-tight">
          {format(value)}
        </span>
        <span className="text-muted-foreground text-[13px]">of {format(target)}</span>
      </div>
      <TickMeter
        label={label}
        value={value}
        max={target}
        target={pace}
        valueText={`${format(value)} of ${format(target)}`}
        className="my-3.5"
      />
      <div className="flex items-center justify-between gap-2 text-xs">
        <Lamp status={status} className="text-xs">
          {format(Math.abs(gap))} {gap >= 0 ? over : under} pace
        </Lamp>
        <span className="font-figure">{percent((value / target) * 100)}</span>
      </div>
    </Panel>
  );
}
