"use client";

import { Panel } from "@/components/dashlet/panel";
import { TimelineChart } from "@/components/dashlet/timeline-chart";

export default function Demo() {
  return (
    <Panel className="w-full max-w-2xl" title="Kitchen build" hint="Weeks">
      <TimelineChart
        label="Kitchen build plan"
        domain={[0, 8]}
        now={3.4}
        marks={[0, 2, 4, 6, 8].map(at => ({ at, label: `Week ${at}` }))}
        format={v => `week ${v}`}
        rows={[
          { label: "Strip out", items: [{ label: "Old units", start: 0, end: 1, done: 1 }] },
          {
            label: "Pipes",
            items: [{ label: "Water and gas", start: 1, end: 3, done: 1, color: "var(--chart-2)" }],
          },
          {
            label: "Walls",
            items: [{ label: "Plaster", start: 2.5, end: 4.5, done: 0.4, color: "var(--chart-3)" }],
          },
          {
            label: "Fitting",
            items: [{ label: "Cupboards", start: 4.5, end: 7, color: "var(--chart-5)" }],
          },
        ]}
      />
    </Panel>
  );
}
