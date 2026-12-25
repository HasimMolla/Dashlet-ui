"use client";

import { Panel } from "@/components/dashlet/panel";
import { WaterfallChart } from "@/components/dashlet/waterfall-chart";

export default function Demo() {
  return (
    <Panel className="w-full max-w-2xl" title="Members" hint="How November became December">
      <WaterfallChart
        label="Change in members"
        data={[
          { label: "November", value: 4210, total: true },
          { label: "Joined", value: 640 },
          { label: "Came back", value: 85 },
          { label: "Paused", value: -120 },
          { label: "Left", value: -205 },
          { label: "December", value: 4610, total: true },
        ]}
        format={v => v.toLocaleString("en-US")}
      />
    </Panel>
  );
}
