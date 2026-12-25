"use client";

import { GoalCard } from "@/components/dashlet/goal-card";
import { money } from "@/lib/dashlet";

export default function Demo() {
  return (
    <div className="@container w-full max-w-2xl">
      <div className="grid gap-2.5 @sm:grid-cols-2">
        <GoalCard label="Contracts this quarter" value={196} target={240} elapsed={0.75} />
        <GoalCard
          label="Cloud budget"
          value={92_000}
          target={120_000}
          elapsed={0.75}
          good="down"
          format={money}
        />
      </div>
    </div>
  );
}
