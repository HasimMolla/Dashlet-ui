import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";
import { Lamp } from "@/components/dashlet/lamp";

export interface ActivityFeedProps extends React.ComponentProps<"ol"> {
  items: {
    /** Short time, such as "09:42" or "2 h". */
    time: string;
    title: React.ReactNode;
    note?: React.ReactNode;
    status?: Status;
  }[];
}

/** What happened, newest first, hung on a time ruler. */
export function ActivityFeed({ items, className, ...props }: ActivityFeedProps) {
  return (
    <ol className={cn("text-[13px]", className)} {...props}>
      {items.map((item, i) => (
        <li
          key={i}
          className="group relative grid grid-cols-[2.75rem_1rem_minmax(0,1fr)] gap-x-2 pb-3.5 last:pb-0"
        >
          <time className="font-figure text-muted-foreground pt-px text-right text-[11px] leading-5">
            {item.time}
          </time>
          <span className="relative flex justify-center pt-1">
            <span
              className="bg-border absolute top-0 bottom-[-14px] w-px group-last:hidden"
              aria-hidden
            />
            <Lamp
              status={item.status ?? "idle"}
              className="bg-card ring-card relative h-3 ring-3"
            />
          </span>
          <div className="min-w-0 leading-5">
            <div className="text-pretty">{item.title}</div>
            {item.note && <div className="text-muted-foreground text-xs">{item.note}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
