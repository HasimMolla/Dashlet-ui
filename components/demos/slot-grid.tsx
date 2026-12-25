"use client";

import * as React from "react";
import { SlotGrid } from "@/components/dashlet/slot-grid";
import type { Status } from "@/lib/dashlet";

const names = ["1", "2", "3", "4", "5", "6", "7", "8"];
const taken: Record<string, string> = { T2: "Until 20:30", T5: "Until 21:00", W3: "Until 19:45" };

export default function Demo() {
  const [mine, setMine] = React.useState("T3");
  const slots = (row: string) =>
    names.map(n => {
      const id = row + n;
      const status: Status = id === mine ? "warn" : taken[id] ? "critical" : "good";
      return { id, label: id, status, note: id === mine ? "Your table" : (taken[id] ?? "Free") };
    });
  return (
    <SlotGrid
      className="w-full max-w-2xl"
      words={{ good: "Free", warn: "Yours", critical: "Taken" }}
      groups={[
        { label: "Terrace", slots: slots("T") },
        { label: "By the window", slots: slots("W") },
      ]}
      onSelect={s => s.status === "good" && setMine(s.id)}
    />
  );
}
