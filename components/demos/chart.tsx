"use client";

import { Panel } from "@/components/dashlet/panel";
import { Plot } from "@/components/dashlet/chart";

const tides = [
  { time: "00", low: 0.4, high: 2.9 },
  { time: "03", low: 0.7, high: 3.4 },
  { time: "06", low: 1.1, high: 3.9 },
  { time: "09", low: 0.8, high: 3.6 },
  { time: "12", low: 0.3, high: 3.0 },
  { time: "15", low: 0.5, high: 3.2 },
  { time: "18", low: 1.0, high: 4.1 },
  { time: "21", low: 0.9, high: 3.7 },
];

/** A range chart that does not ship with Dashlet, drawn on the shared base. */
export default function Demo() {
  return (
    <Panel className="w-full max-w-2xl" title="Tide range" hint="Metres">
      <Plot
        label="Tide range"
        data={tides}
        x="time"
        band
        series={[
          { key: "low", label: "Low" },
          { key: "high", label: "High" },
        ]}
        legend={false}
      >
        {({ sx, sy }) =>
          tides.map((t, i) => (
            <rect
              key={t.time}
              x={sx(i) - 5}
              width={10}
              y={sy(t.high)}
              height={sy(t.low) - sy(t.high)}
              rx={5}
              fill="var(--chart-1)"
            />
          ))
        }
      </Plot>
    </Panel>
  );
}
