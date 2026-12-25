"use client";

import { CalendarHeatmap } from "@/components/dashlet/calendar-heatmap";
import { Panel } from "@/components/dashlet/panel";

const minutes = Array.from({ length: 182 }, (_, i) =>
  i % 7 === 6 ? 0 : 12 + ((i * 29) % 47) + Math.floor(i / 9),
);

export default function Demo() {
  return (
    <Panel className="w-full max-w-2xl" title="Reading streak" hint="Minutes per day">
      <CalendarHeatmap
        label="Minutes read per day"
        start="2026-06-27"
        values={minutes}
        format={v => `${v} min`}
      />
    </Panel>
  );
}
