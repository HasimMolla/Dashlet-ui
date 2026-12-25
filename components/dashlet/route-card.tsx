import { cn } from "@/lib/utils";
import { clamp, type Status } from "@/lib/dashlet";
import { Lamp } from "@/components/dashlet/lamp";

export interface RouteCardProps extends React.ComponentProps<"div"> {
  /** Shipment, trip or flight number. */
  code: string;
  from: { place: string; time: string };
  to: { place: string; time: string };
  /** How far along, from 0 to 1. */
  progress: number;
  status: Status;
  /** Says what the status means, such as "On time" or "2 h late". */
  statusText: string;
  /** Vehicle, carrier or load. */
  note?: string;
}

/** One journey, drawn to scale. */
export function RouteCard({
  code,
  from,
  to,
  progress,
  status,
  statusText,
  note,
  className,
  ...props
}: RouteCardProps) {
  const at = clamp(progress * 100, 0, 100);
  return (
    <div className={cn("text-[13px]", className)} {...props}>
      <div className="flex items-center gap-2">
        <span className="font-figure text-xs font-bold">{code}</span>
        {note && <span className="text-muted-foreground truncate text-xs">{note}</span>}
        <Lamp status={status} className="ml-auto text-xs">
          {statusText}
        </Lamp>
      </div>
      <div
        className="relative my-2.5 h-3.5"
        role="meter"
        aria-label={`${code} progress`}
        aria-valuenow={Math.round(at)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-[repeating-linear-gradient(90deg,var(--input)_0_1px,transparent_1px_4%)]" />
        <div className="bg-input absolute inset-x-0 top-1 h-0.5" />
        <div className="bg-chart-1 absolute top-1 left-0 h-0.5" style={{ width: `${at}%` }} />
        <div
          className="bg-chart-1 ring-card absolute top-0 size-2.5 -translate-x-1/2 rounded-full ring-2"
          style={{ left: `${at}%` }}
        />
      </div>
      <div className="flex justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate font-medium">{from.place}</div>
          <div className="font-figure text-muted-foreground text-[11px]">{from.time}</div>
        </div>
        <div className="min-w-0 text-right">
          <div className="truncate font-medium">{to.place}</div>
          <div className="font-figure text-muted-foreground text-[11px]">{to.time}</div>
        </div>
      </div>
    </div>
  );
}
