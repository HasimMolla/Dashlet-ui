import { cn } from "@/lib/utils";
import { seriesColor } from "@/components/dashlet/chart";

export interface AgendaProps extends React.ComponentProps<"div"> {
  /** First and last hour shown, on a 24-hour clock. */
  from: number;
  to: number;
  /** `start` and `end` are hours, so 9.5 is half past nine. */
  events: { label: string; start: number; end: number; note?: string; color?: string }[];
  /** Draws the needle at the current time. */
  now?: number;
  /** Pixels per hour. */
  hourHeight?: number;
}

const clock = (h: number) =>
  `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;

/** One day on a vertical ruler. */
export function Agenda({
  from,
  to,
  events,
  now,
  hourHeight = 44,
  className,
  ...props
}: AgendaProps) {
  const y = (h: number) => (h - from) * hourHeight + 8;
  return (
    <div className={cn("relative text-xs", className)} style={{ height: y(to) + 8 }} {...props}>
      {Array.from({ length: to - from + 1 }, (_, i) => (
        <div
          key={i}
          className="absolute inset-x-0 flex items-center gap-2"
          style={{ top: y(from + i) - 7 }}
          aria-hidden
        >
          <span className="font-figure text-muted-foreground w-9 text-right text-[10px] leading-[14px]">
            {clock(from + i)}
          </span>
          <span className="bg-border h-px flex-1" />
        </div>
      ))}
      {now !== undefined && (
        <div
          className="bg-critical pointer-events-none absolute right-0 left-10 h-0.5 -translate-y-px"
          style={{ top: y(now) }}
        >
          <span className="border-l-critical absolute -top-[3px] -left-1 border-y-4 border-l-6 border-y-transparent" />
          <span className="sr-only">Now {clock(now)}</span>
        </div>
      )}
      <ul>
        {events.map((e, i) => {
          const short = (e.end - e.start) * hourHeight < 34;
          return (
            <li
              key={i}
              className={cn(
                "bg-card absolute right-0 left-12 flex overflow-hidden rounded-sm border-l-4 px-2 leading-tight",
                short ? "items-center gap-2" : "flex-col py-1.5",
              )}
              style={{
                top: y(e.start) + 1,
                height: (e.end - e.start) * hourHeight - 2,
                borderColor: seriesColor(e, 0),
                background: `color-mix(in oklab, ${seriesColor(e, 0)} 15%, var(--card))`,
              }}
            >
              <span className="truncate font-medium">{e.label}</span>
              <span className="text-muted-foreground truncate">
                <span className="font-figure text-[10px]">
                  {clock(e.start)}–{clock(e.end)}
                </span>
                {e.note && ` · ${e.note}`}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
