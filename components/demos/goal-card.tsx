"use client";

import { GoalCard } from "@/components/dashlet/goal-card";

export default function Demo() {
  return (
    <div className="grid w-full max-w-2xl gap-2.5 sm:grid-cols-2">
      <GoalCard label="Trees planted" value={1840} target={2400} elapsed={0.7} />
      <GoalCard
        label="Travel budget"
        value={9200}
        target={12000}
        elapsed={0.7}
        good="down"
        format={v => `$${v.toLocaleString("en-US")}`}
      />
    </div>
  );
}
