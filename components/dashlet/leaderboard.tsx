import { PikaIcon } from "@pikaicons/react";
import { ChevronDownIcon, ChevronUpIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { TickMeter } from "@/components/dashlet/tick-meter";

export interface LeaderboardProps extends React.ComponentProps<"ol"> {
  /** Best first. */
  items: {
    name: string;
    note?: string;
    value: number;
    /** Personal target. The meter fills towards it. */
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
    <ol className={cn("text-[13px]", className)} {...props}>
      {items.map((p, i) => (
        <li
          key={p.name}
          className="grid grid-cols-[1.75rem_auto_minmax(0,1fr)_auto] items-center gap-x-2.5 border-b py-2 first:pt-0 last:border-0 last:pb-0"
        >
          <span className="font-figure text-muted-foreground flex items-center text-xs">
            {i + 1}
            {!!p.moved &&
              (p.moved > 0 ? (
                <PikaIcon icon={ChevronUpIcon} className="text-good-text size-3.5" aria-label={`up ${p.moved}`} />
              ) : (
                <PikaIcon icon={ChevronDownIcon}
                  className="text-critical-text size-3.5"
                  aria-label={`down ${-p.moved}`}
                />
              ))}
          </span>
          <Avatar name={p.name} size="sm" />
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="truncate font-medium">{p.name}</span>
              {p.note && <span className="text-muted-foreground truncate text-xs">{p.note}</span>}
            </div>
            <TickMeter
              label={`${p.name} progress`}
              value={p.value}
              max={p.target ?? most}
              valueText={format(p.value)}
              className="mt-1 h-1.5"
            />
          </div>
          <span className="font-figure pl-1 text-right text-xs">{format(p.value)}</span>
        </li>
      ))}
    </ol>
  );
}
