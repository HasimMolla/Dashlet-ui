import { PikaIcon } from "@pikaicons/react";
import { ChevronDownIcon, ChevronUpIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { Progress } from "@/components/dashlet/progress";

export interface LeaderboardProps extends React.ComponentProps<"ol"> {
  /** Best first. */
  items: {
    name: string;
    note?: string;
    value: number;
    /** Personal target. The bar fills towards it. */
    target?: number;
    /** Places gained or lost since last time. */
    moved?: number;
  }[];
  format?: (v: number) => string;
}

/** Who is ahead, who is climbing, and who is still short of target. */
export function Leaderboard({
  items,
  format = v => v.toLocaleString("en-US"),
  className,
  ...props
}: LeaderboardProps) {
  const most = Math.max(...items.map(i => i.target ?? i.value));
  return (
    <ol
      className={cn("grid grid-cols-[auto_auto_minmax(0,1fr)_auto] gap-x-3 text-[13px]", className)}
      {...props}
    >
      {items.map((p, i) => (
        <li
          key={p.name}
          className="col-span-4 grid grid-cols-subgrid items-center border-b py-2.5 first:pt-0 last:border-0 last:pb-0"
        >
          <span className="font-figure text-muted-foreground flex min-w-7 items-center gap-0.5 text-xs">
            {i + 1}
            {!!p.moved && (
              <PikaIcon
                icon={p.moved > 0 ? ChevronUpIcon : ChevronDownIcon}
                size={14}
                className={p.moved > 0 ? "text-good-text" : "text-critical-text"}
                aria-label={p.moved > 0 ? `up ${p.moved}` : `down ${-p.moved}`}
              />
            )}
          </span>
          <Avatar name={p.name} />
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="truncate font-medium">{p.name}</span>
              {p.note && <span className="text-muted-foreground truncate text-xs">{p.note}</span>}
            </div>
            <Progress
              aria-label={`${p.name}, on the way to the target`}
              value={p.value}
              max={p.target ?? most}
              format={() => format(p.value)}
              className="mt-1.5"
            />
          </div>
          <span className="font-figure min-w-10 text-right font-medium">{format(p.value)}</span>
        </li>
      ))}
    </ol>
  );
}
