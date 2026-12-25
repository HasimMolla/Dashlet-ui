"use client";

import { LineChart } from "@/components/dashlet/line-chart";
import { Panel } from "@/components/dashlet/panel";

const hours = [
  { time: "06", mumbai: 27, delhi: 12, chennai: 25 },
  { time: "09", mumbai: 29, delhi: 15, chennai: 28 },
  { time: "12", mumbai: 32, delhi: 21, chennai: 31 },
  { time: "15", mumbai: 33, delhi: 23, chennai: 31 },
  { time: "18", mumbai: 30, delhi: 18, chennai: 29 },
  { time: "21", mumbai: 28, delhi: 14, chennai: 27 },
];

export default function Demo() {
  return (
    <Panel className="w-full max-w-2xl" title="Temperature today" hint="°C">
      <LineChart
        label="Temperature today"
        data={hours}
        x="time"
        focus="delhi"
        domain={[0, 40]}
        series={[
          { key: "mumbai", label: "Mumbai" },
          { key: "delhi", label: "Delhi" },
          { key: "chennai", label: "Chennai" },
        ]}
        format={v => `${v}°`}
      />
    </Panel>
  );
}
