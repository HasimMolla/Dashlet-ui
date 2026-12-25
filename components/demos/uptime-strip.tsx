"use client";

import { Lamp } from "@/components/dashlet/lamp";
import type { Status } from "@/lib/dashlet";
import { UptimeStrip } from "@/components/dashlet/uptime-strip";

const bad: Record<number, [Status, string]> = {
  11: ["warn", "Slow for 20 minutes"],
  38: ["critical", "Down for 1 hour"],
  39: ["warn", "Catching up"],
};
const days = Array.from({ length: 60 }, (_, i) => ({
  label: `${59 - i} days ago`,
  status: bad[i]?.[0] ?? ("good" as Status),
  note: bad[i]?.[1],
}));

export default function Demo() {
  return (
    <div className="w-full max-w-xl space-y-2">
      <div className="flex justify-between text-[13px]">
        <Lamp status="good">Payments</Lamp>
        <span className="font-figure text-xs">99.86%</span>
      </div>
      <UptimeStrip label="Payments, last 60 days" days={days} />
    </div>
  );
}
