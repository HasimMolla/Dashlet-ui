import type { Status } from "@/lib/dashlet";
import { Lamp } from "@/components/dashlet/lamp";
import { LiveChart } from "@/components/dashlet/live-chart";
import { Panel, type PanelProps } from "@/components/dashlet/panel";
import { cn } from "@/lib/utils";

/** A stylised heartbeat, for demos. `t` counts beats. Not for clinical use. */
export function heartbeat(t: number) {
  const x = ((t % 1) + 1) % 1;
  const bump = (at: number, wide: number, high: number) =>
    high * Math.exp(-(((x - at) / wide) ** 2));
  return (
    bump(0.16, 0.035, 9) -
    bump(0.255, 0.016, 9) +
    bump(0.3, 0.02, 72) -
    bump(0.35, 0.018, 20) +
    bump(0.56, 0.055, 15) +
    28
  );
}

export interface VitalsCardProps extends Omit<PanelProps, "title" | "children"> {
  patient: string;
  /** Bed or room. */
  bed: string;
  status: Status;
  /** Points of the heart trace, oldest first, from 0 to 100. */
  trace: number[];
  readings: { label: string; value: string; unit: string; status?: Status }[];
}

/** A bedside monitor for one patient. */
export function VitalsCard({
  patient,
  bed,
  status,
  trace,
  readings,
  className,
  ...props
}: VitalsCardProps) {
  return (
    <Panel
      title={patient}
      hint={bed}
      action={<Lamp status={status} live={status === "critical"} className="pr-2" />}
      className={className}
      {...props}
    >
      <LiveChart
        label="Heart trace"
        values={trace}
        window={trace.length}
        height={76}
        format={() => ""}
      />
      <dl className="mt-3 grid grid-cols-4 gap-2">
        {readings.map(r => (
          <div key={r.label} className="min-w-0">
            <dt className="text-muted-foreground flex items-center gap-1 text-[11px]">
              {r.status && r.status !== "good" && (
                <Lamp status={r.status} className="[&_svg]:size-2.5" />
              )}
              {r.label}
            </dt>
            <dd className="mt-0.5">
              <span
                className={cn(
                  "text-lg leading-none font-medium tracking-tight",
                  r.status === "critical" && "text-critical-text",
                )}
              >
                {r.value}
              </span>{" "}
              <span className="text-muted-foreground text-[10px]">{r.unit}</span>
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
