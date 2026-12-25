"use client";

import * as React from "react";
import { AreaChart } from "@/components/dashlet/area-chart";
import { MetricRail } from "@/components/dashlet/metric-rail";

const days = [
  { day: "Mon", steps: 7200, sleep: 6.8, water: 1.9 },
  { day: "Tue", steps: 9100, sleep: 7.2, water: 2.2 },
  { day: "Wed", steps: 5400, sleep: 5.9, water: 1.4 },
  { day: "Thu", steps: 11200, sleep: 7.6, water: 2.4 },
  { day: "Fri", steps: 8800, sleep: 7.1, water: 2.0 },
  { day: "Sat", steps: 13400, sleep: 8.3, water: 2.6 },
];

export default function Demo() {
  const [metric, setMetric] = React.useState<"steps" | "sleep" | "water">("steps");
  return (
    <MetricRail
      className="w-full max-w-2xl"
      label="Metric to plot"
      value={metric}
      onChange={setMetric}
      metrics={[
        { key: "steps", label: "Steps", value: "9,183", delta: 14 },
        { key: "sleep", label: "Sleep", value: "7.2 h", delta: -3 },
        { key: "water", label: "Water", value: "2.1 L", delta: 6 },
      ]}
    >
      <AreaChart label={metric} data={days} x="day" series={[{ key: metric, label: metric }]} />
    </MetricRail>
  );
}
