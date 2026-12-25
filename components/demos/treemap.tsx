"use client";

import { Panel } from "@/components/dashlet/panel";
import { Treemap } from "@/components/dashlet/treemap";

export default function Demo() {
  return (
    <Panel
      className="w-full max-w-2xl"
      title="Farm income"
      hint="Colour shows change since last year"
    >
      <Treemap
        label="Farm income by crop"
        format={v => `$${v}K`}
        data={[
          { label: "Mango", value: 340, change: 12 },
          { label: "Rice", value: 260, change: -4 },
          { label: "Coconut", value: 180, change: 2 },
          { label: "Banana", value: 120, change: 21 },
          { label: "Pepper", value: 90, change: -16 },
          { label: "Honey", value: 34, change: 8 },
        ]}
      />
    </Panel>
  );
}
