"use client";

import * as React from "react";
import { Knob } from "@/components/dashlet/knob";

export default function Demo() {
  const [heat, setHeat] = React.useState(180);
  const [fan, setFan] = React.useState(1);
  return (
    <div className="flex flex-wrap justify-center gap-14">
      <Knob
        label="Oven"
        value={heat}
        onChange={setHeat}
        min={50}
        max={250}
        step={10}
        format={v => `${v}°`}
      />
      <Knob
        label="Fan"
        value={fan}
        onChange={setFan}
        min={0}
        max={3}
        marks={["Off", "Low", "Mid", "High"]}
        format={v => ["Off", "Low", "Mid", "High"][v]}
      />
    </div>
  );
}
