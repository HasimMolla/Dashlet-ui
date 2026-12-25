"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { SearchBigIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";
import { Input } from "@/components/dashlet/input";
import { Lamp } from "@/components/dashlet/lamp";
import { Segmented } from "@/components/dashlet/segmented";
import { Switch } from "@/components/dashlet/switch";

export interface LogEntry {
  id: string;
  time: string;
  level: "info" | "warn" | "error";
  source: string;
  message: string;
}

export interface LogTableProps {
  /** Oldest first, as they arrive. */
  entries: LogEntry[];
  height?: number;
  className?: string;
}

const lamps: Record<LogEntry["level"], Status> = { info: "idle", warn: "warn", error: "critical" };

/** Log lines that stay pinned to the newest until you scroll up to read. */
export function LogTable({ entries, height = 260, className }: LogTableProps) {
  const [level, setLevel] = React.useState<"all" | "warn" | "error">("all");
  const [query, setQuery] = React.useState("");
  const [follow, setFollow] = React.useState(true);
  const box = React.useRef<HTMLDivElement>(null);
  const shown = entries.filter(
    e =>
      (level === "all" || e.level === level || (level === "warn" && e.level === "error")) &&
      `${e.source} ${e.message}`.toLowerCase().includes(query.toLowerCase()),
  );
  React.useEffect(() => {
    if (follow && box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [follow, shown.length]);
  return (
    <div className={cn("text-xs", className)}>
      <div className="flex flex-wrap items-center gap-2 border-b px-2.5 py-2">
        <Input
          type="search"
          aria-label="Search logs"
          placeholder="Search logs"
          before={<PikaIcon icon={SearchBigIcon} />}
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="w-44 [&_input]:h-7 [&_input]:text-xs"
        />
        <Segmented
          label="Level"
          value={level}
          onChange={setLevel}
          options={[
            { value: "all", label: "All" },
            { value: "warn", label: "Warnings" },
            { value: "error", label: "Errors" },
          ]}
        />
        <Switch
          label="Follow"
          checked={follow}
          onChange={e => setFollow(e.target.checked)}
          className="ml-auto text-xs"
        />
      </div>
      <div
        ref={box}
        role="log"
        aria-label="Log lines"
        tabIndex={0}
        onScroll={e => {
          const el = e.currentTarget;
          setFollow(el.scrollHeight - el.scrollTop - el.clientHeight < 8);
        }}
        className="overflow-auto py-1 font-mono text-[11px] leading-5"
        style={{ height }}
      >
        {shown.map(e => (
          <div
            key={e.id}
            className={cn(
              "hover:bg-muted flex gap-2.5 px-3.5",
              e.level === "error" && "bg-critical/8",
            )}
          >
            <span className="font-figure text-muted-foreground shrink-0">{e.time}</span>
            <Lamp status={lamps[e.level]} className="[&_svg]:size-2.5">
              <span className="sr-only">{e.level}</span>
            </Lamp>
            <span className="text-primary-text w-20 shrink-0 truncate">{e.source}</span>
            <span className="min-w-0 break-words">{e.message}</span>
          </div>
        ))}
        {!shown.length && (
          <p className="text-muted-foreground px-3.5 py-6 text-center font-sans">No lines match.</p>
        )}
      </div>
    </div>
  );
}
