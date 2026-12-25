"use client";

import * as React from "react";
import { LogTable, type LogEntry } from "@/components/dashlet/log-table";
import { Panel } from "@/components/dashlet/panel";

const lines: Omit<LogEntry, "id" | "time">[] = [
  { level: "info", source: "door", message: "Opened with card 0412" },
  { level: "info", source: "heating", message: "Hall set to 21°C" },
  { level: "warn", source: "battery", message: "Smoke alarm 3 is at 12%" },
  { level: "info", source: "lights", message: "Garden switched off" },
  { level: "error", source: "camera", message: "No signal from the gate for 60 s" },
];

export default function Demo() {
  const [n, setN] = React.useState(14);
  React.useEffect(() => {
    const id = setInterval(() => setN(v => v + 1), 1500);
    return () => clearInterval(id);
  }, []);
  const entries = Array.from({ length: n }, (_, i) => ({
    ...lines[(i * 3) % lines.length],
    id: String(i),
    time: `18:${String(Math.floor(i / 20) % 60).padStart(2, "0")}:${String((i * 3) % 60).padStart(2, "0")}`,
  }));
  return (
    <Panel className="w-full max-w-2xl" title="House log" flush>
      <LogTable entries={entries} height={240} />
    </Panel>
  );
}
