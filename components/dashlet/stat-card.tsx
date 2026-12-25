import { cn } from "@/lib/utils";
import { arcPath, clamp, type Status } from "@/lib/dashlet";
import { Delta, type DeltaProps } from "@/components/dashlet/delta";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel, type PanelProps } from "@/components/dashlet/panel";
import { Readout } from "@/components/dashlet/readout";
import { Sparkline } from "@/components/dashlet/sparkline";

export interface StatCardProps extends Omit<PanelProps, "title" | "children"> {
  label: string;
  /** The figure, already formatted. */
  value: string;
  /** A unit after the figure, smaller and quieter. */
  unit?: string;
  /** Change since the last period. */
  delta?: number;
  /** Which direction is good news. */
  good?: DeltaProps["good"];
  deltaSuffix?: string;
  /** What the change is measured against. */
  compare?: string;
  /** Recent values for the small chart. */
  trend?: number[];
  /** "line" and "bars" sit beside the figure, "area" fills the bottom of the card. */
  trendType?: "line" | "bars" | "area";
  /** A share from 0 to 100, drawn as a ring in place of a trend. */
  ring?: number;
  /** A picture for the metric, on a soft square. */
  icon?: React.ReactNode;
  /** "lg" is for the one number that matters most. */
  size?: "md" | "lg";
  status?: Status;
  /** Puts the figure on a plate that keeps its width, for a number that changes all the time. */
  readout?: boolean;
}

/** One number, where it is heading, and whether that is good. */
export function StatCard({
  label,
  value,
  unit,
  delta,
  good,
  deltaSuffix,
  compare,
  trend,
  trendType,
  ring,
  icon,
  size = "md",
  status,
  readout,
  action,
  ...props
}: StatCardProps) {
  const wash = trend && trendType === "area";
  const figure = (
    <div className="min-w-0">
      {readout ? (
        <Readout value={value} label={label} />
      ) : (
        <div
          className={cn(
            "font-display leading-none font-medium tracking-tight whitespace-nowrap tabular-nums",
            size === "lg" ? "text-[44px]" : "text-[28px]",
          )}
        >
          {value}
          {unit && <span className="text-muted-foreground ml-1 text-[0.55em]">{unit}</span>}
        </div>
      )}
      {(delta !== undefined || compare) && (
        <div className="text-muted-foreground mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs whitespace-nowrap">
          {delta !== undefined && <Delta value={delta} good={good} suffix={deltaSuffix} />}
          {compare}
        </div>
      )}
    </div>
  );
  return (
    <Panel
      title={label}
      action={action ?? (status && <Lamp status={status} className="pr-2" />)}
      flush={!!wash}
      {...props}
    >
      {wash ? (
        <div className="flex h-full flex-col justify-between gap-3">
          <div className="px-4 pt-3">{figure}</div>
          <Sparkline values={trend} wash className="h-14 w-full" />
        </div>
      ) : (
        <div className="@container flex h-full items-end gap-3">
          {icon && (
            <span className="bg-soft text-primary-text grid size-11 shrink-0 place-items-center self-center rounded-md [&_svg]:size-5">
              {icon}
            </span>
          )}
          {figure}
          {ring !== undefined && (
            <svg viewBox="0 0 40 40" className="ml-auto size-14 shrink-0" aria-hidden>
              <circle cx={20} cy={20} r={16} className="stroke-foreground/8 fill-none stroke-4" />
              <path
                d={arcPath(20, 20, 16, 0, clamp(ring, 0, 100) * 3.6)}
                className="stroke-chart-1 fill-none stroke-4"
                strokeLinecap="round"
              />
            </svg>
          )}
          {trend && (
            <Sparkline
              values={trend}
              type={trendType as "line" | "bars"}
              fill
              className={cn(
                "mb-0.5 ml-auto h-9 w-20 min-w-0 shrink",
                compare ? "@max-[14rem]:hidden" : "@max-[10rem]:hidden",
              )}
            />
          )}
        </div>
      )}
    </Panel>
  );
}
