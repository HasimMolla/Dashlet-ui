"use client";

import * as React from "react";
import { Button } from "@/components/dashlet/button";
import { Gauge } from "@/components/dashlet/gauge";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  const [bar, setBar] = React.useState(6.4);
  const step = (by: number) => setBar(Math.round((bar + by) * 10) / 10);
  return (
    <Panel
      className="w-full max-w-xs"
      title="Boiler 2"
      hint="Pressure"
      footer={
        <>
          <span className="mr-auto" aria-live="polite">
            {bar > 9 ? "Too high" : bar > 8 ? "High" : bar < 4 ? "Too low" : "Normal"}
          </span>
          <Button size="sm" variant="ghost" disabled={bar <= 0} onClick={() => step(-0.8)}>
            Lower
          </Button>
          <Button size="sm" variant="ghost" disabled={bar >= 12} onClick={() => step(0.8)}>
            Raise
          </Button>
        </>
      }
    >
      <Gauge
        label="Pressure in boiler 2"
        value={bar}
        min={0}
        max={12}
        zones={[
          { to: 4, color: "var(--warn)" },
          { to: 8, color: "var(--good)" },
          { to: 9, color: "var(--warn)" },
          { to: 12, color: "var(--critical)" },
        ]}
        format={v => v.toFixed(v % 1 ? 1 : 0)}
        caption="bar"
      />
    </Panel>
  );
}
