"use client";

import { Gauge } from "@/components/dashlet/gauge";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  return (
    <Panel className="w-full max-w-xs" title="Tyre pressure" hint="Front left">
      <Gauge
        label="Tyre pressure"
        value={2.4}
        min={0}
        max={4}
        zones={[
          { to: 1.8, color: "var(--critical)" },
          { to: 2.2, color: "var(--warn)" },
          { to: 2.8, color: "var(--good)" },
          { to: 3.2, color: "var(--warn)" },
          { to: 4, color: "var(--critical)" },
        ]}
        format={v => `${v.toFixed(1)}`}
        caption="bar"
      />
    </Panel>
  );
}
