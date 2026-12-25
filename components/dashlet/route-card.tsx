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

/** One journey: where it started, where it is now and when it should arrive. */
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
      <div className="flex items-center gap-2 text-xs">
        <span className="font-figure font-semibold">{code}</span>
        {note && <span className="text-muted-foreground truncate">{note}</span>}
        <Lamp status={status} className="ml-auto text-xs">
          {statusText}
        </Lamp>
      </div>
      <div
        className="relative mt-4 mb-3 flex h-3 items-center"
        role="meter"
        aria-label={`${code} progress`}
        aria-valuenow={Math.round(at)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span className="bg-foreground/10 h-1 w-full rounded-full" />
        <span className="bg-chart-1 absolute h-1 rounded-full" style={{ width: `${at}%` }} />
        <span
          className="bg-chart-1 ring-card absolute size-3 -translate-x-1/2 rounded-full ring-2"
          style={{ left: `clamp(6px, ${at}%, 100% - 6px)` }}
        />
      </div>
      <div className="flex justify-between gap-3">
        {[from, to].map((stop, i) => (
          <div key={i} className={cn("min-w-0", i && "text-right")}>
            <div className="truncate font-medium">{stop.place}</div>
            <div className="font-figure text-muted-foreground truncate text-xs">{stop.time}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
