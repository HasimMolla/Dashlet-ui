"use client";

import { Panel } from "@/components/dashlet/panel";
import { SankeyChart } from "@/components/dashlet/sankey-chart";

export default function Demo() {
  return (
    <Panel className="w-full max-w-2xl" title="Where a salary goes" hint="December">
      <SankeyChart
        label="Where a salary goes"
        format={v => `$${v.toLocaleString("en-US")}`}
        nodes={[
          { id: "pay", label: "Salary" },
          { id: "side", label: "Side work" },
          { id: "all", label: "Money in", color: "var(--foreground)" },
          { id: "home", label: "Home", color: "var(--chart-2)" },
          { id: "food", label: "Food", color: "var(--chart-3)" },
          { id: "fun", label: "Fun", color: "var(--chart-4)" },
          { id: "save", label: "Savings", color: "var(--good)" },
        ]}
        links={[
          { from: "pay", to: "all", value: 4200 },
          { from: "side", to: "all", value: 650 },
          { from: "all", to: "home", value: 1900 },
          { from: "all", to: "food", value: 820 },
          { from: "all", to: "fun", value: 540 },
          { from: "all", to: "save", value: 1590 },
        ]}
      />
    </Panel>
  );
}
