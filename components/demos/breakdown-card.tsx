"use client";

import { BreakdownCard } from "@/components/dashlet/breakdown-card";
import { money } from "@/lib/dashlet";

export default function Demo() {
  return (
    <BreakdownCard
      className="w-full max-w-md"
      title="Cloud costs"
      hint="December"
      good="down"
      format={money}
      items={[
        { label: "Servers", value: 48_200, delta: 6.1 },
        { label: "Databases", value: 21_400, delta: -2.3 },
        { label: "Storage", value: 12_900, delta: 11.8 },
        { label: "Traffic", value: 7_300, delta: -0.9 },
      ]}
    />
  );
}
