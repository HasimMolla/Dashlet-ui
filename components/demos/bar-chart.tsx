"use client";

import * as React from "react";
import { BarChart } from "@/components/dashlet/bar-chart";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";

const days = [
  { day: "Mon", dinein: 82, takeaway: 41 },
  { day: "Tue", dinein: 74, takeaway: 45 },
  { day: "Wed", dinein: 91, takeaway: 52 },
  { day: "Thu", dinein: 108, takeaway: 60 },
  { day: "Fri", dinein: 164, takeaway: 98 },
  { day: "Sat", dinein: 187, takeaway: 121 },
  { day: "Sun", dinein: 142, takeaway: 110 },
];

export default function Demo() {
  const [look, setLook] = React.useState("Grouped");
  return (
    <Panel
      className="w-full max-w-2xl"
      title="Meals served"
      action={
        <Segmented
          label="Look"
          options={["Grouped", "Stacked", "Lit"]}
          value={look}
          onChange={setLook}
        />
      }
    >
      <BarChart
        label="Meals served per day"
        data={days}
        x="day"
        stacked={look === "Stacked"}
        led={look === "Lit"}
        series={[
          { key: "dinein", label: "At the table" },
          { key: "takeaway", label: "Takeaway" },
        ]}
      />
    </Panel>
  );
}
