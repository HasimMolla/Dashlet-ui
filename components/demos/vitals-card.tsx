"use client";

import * as React from "react";
import { VitalsCard, heartbeat } from "@/components/dashlet/vitals-card";

export default function Demo() {
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => setTick(t => t + 2), 60);
    return () => clearInterval(id);
  }, []);
  return (
    <VitalsCard
      className="w-full max-w-md"
      patient="M. Osei"
      bed="Bed 4"
      status="warn"
      trace={Array.from({ length: 240 }, (_, i) => heartbeat((i + tick) / 52))}
      readings={[
        { label: "Pulse", value: "98", unit: "bpm", status: "warn" },
        { label: "Oxygen", value: "97", unit: "%" },
        { label: "Pressure", value: "128/84", unit: "" },
        { label: "Temp", value: "37.4", unit: "°C" },
      ]}
    />
  );
}
