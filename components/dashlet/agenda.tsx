import { cn } from "@/lib/utils";
import { seriesColor } from "@/components/dashlet/chart";

export interface AgendaProps extends React.ComponentProps<"div"> {
  /** First and last hour shown, on a 24-hour clock. */
  from: number;
  to: number;
  /** `start` and `end` are hours, so 9.5 is half past nine. */
  events: { label: string; start: number; end: number; note?: string; color?: string }[];
  /** Draws a line at the current time. */
  now?: number;
  /** Pixels per hour. */
  hourHeight?: number;
}

const clock = (h: number) =>
  `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;

/** Events that overlap share the width: each one takes the first free lane of its group. */
function place(events: AgendaProps["events"]) {
  const spots: { lane: number; group: number }[] = [];
  const lanes: number[] = [];
  let ends: number[] = [];
  const order = events.map((_, i) => i).sort((a, b) => events[a].start - events[b].start);
  for (const i of order) {
    const { start, end } = events[i];
    if (ends.every(t => t <= start)) {
      ends = [];
      lanes.push(0);
    }
    const free = ends.findIndex(t => t <= start);
    const lane = free < 0 ? ends.length : free;
    ends[lane] = end;
    lanes[lanes.length - 1] = ends.length;
    spots[i] = { lane, group: lanes.length - 1 };
  }
  return spots.map(s => ({ lane: s.lane, of: lanes[s.group] }));
}

/** One day by the hour. Events at the same time sit side by side. */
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
  const spots = place(events);
  return (
    <div className={cn("relative text-xs", className)} style={{ height: y(to) + 8 }} {...props}>
      {Array.from({ length: to - from + 1 }, (_, i) => (
        <div
          key={i}
          className="absolute inset-x-0 flex items-center gap-3"
          style={{ top: y(from + i) - 8 }}
          aria-hidden
        >
          <span className="font-figure text-muted-foreground w-9 text-[11px] leading-4">
            {clock(from + i)}
          </span>
          <span className="bg-border h-px flex-1" />
        </div>
      ))}
      <ul className="absolute inset-y-0 right-0 left-12">
        {events.map((e, i) => {
          const tall = (e.end - e.start) * hourHeight;
          const { lane, of } = spots[i];
          return (
            <li
              key={i}
              className={cn(
                "absolute flex gap-x-2 overflow-hidden rounded-md px-3 leading-4 before:absolute before:inset-y-1.5 before:left-1 before:w-[3px] before:rounded-full before:bg-(--ink)",
                tall < 40 ? "items-center" : "flex-col py-1.5",
              )}
              style={
                {
                  top: y(e.start) + 1,
                  height: tall - 2,
                  left: `${(lane / of) * 100}%`,
                  width: `calc(${100 / of}% - ${lane < of - 1 ? 2 : 0}px)`,
                  background: `color-mix(in oklab, ${seriesColor(e, 0)} 13%, var(--card))`,
                  "--ink": seriesColor(e, 0),
                } as React.CSSProperties
              }
            >
              <span className="truncate font-medium">{e.label}</span>
              <span className="text-muted-foreground font-figure truncate text-[11px]">
                {clock(e.start)} to {clock(e.end)}
                {e.note && `, ${e.note}`}
              </span>
            </li>
          );
        })}
      </ul>
      {now !== undefined && (
        <div
          className="bg-critical pointer-events-none absolute right-0 left-12 h-px"
          style={{ top: y(now) }}
        >
          <span className="bg-critical ring-card absolute -top-[3px] -left-[3px] size-[7px] rounded-full ring-2" />
          <span className="sr-only">Now {clock(now)}</span>
        </div>
      )}
    </div>
  );
}
