import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";
import { Lamp } from "@/components/dashlet/lamp";

export interface ActivityFeedProps extends React.ComponentProps<"ol"> {
  items: {
    /** Short time, such as "09:42" or "24 Dec". */
    time: string;
    title: React.ReactNode;
    note?: React.ReactNode;
    status?: Status;
  }[];
}

/** What happened, newest first, along a line. */
export function ActivityFeed({ items, className, ...props }: ActivityFeedProps) {
  return (
    <ol
      className={cn("grid grid-cols-[auto_0.75rem_minmax(0,1fr)] gap-x-3 text-[13px]", className)}
      {...props}
    >
      {items.map((item, i) => (
        <li key={i} className="group col-span-3 grid grid-cols-subgrid pb-4 leading-5 last:pb-0">
          <time className="font-figure text-muted-foreground min-w-8 text-right text-xs leading-5">
            {item.time}
          </time>
          <span className="relative flex justify-center pt-1">
            <span
              className="bg-border absolute top-5 -bottom-4 w-px group-last:hidden"
              aria-hidden
            />
            <Lamp status={item.status ?? "idle"} className="h-3" />
          </span>
          <div className="min-w-0">
            <div className="text-pretty">{item.title}</div>
            {item.note && <div className="text-muted-foreground text-xs">{item.note}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
