"use client";

import { TickMeter } from "@/components/dashlet/tick-meter";

const drives = [
  { name: "Photos", used: 412 },
  { name: "Backups", used: 798 },
  { name: "Video", used: 951 },
];

export default function Demo() {
  return (
    <div className="w-full max-w-md space-y-5">
      {drives.map(d => (
        <div key={d.name}>
          <div className="mb-1.5 flex justify-between text-[13px]">
            <span className="font-medium">{d.name}</span>
            <span className="font-figure text-muted-foreground text-xs">{d.used} of 1,000 GB</span>
          </div>
          <TickMeter
            label={`${d.name}, storage used`}
            value={d.used}
            max={1000}
            warnAt={750}
            criticalAt={900}
          />
        </div>
      ))}
    </div>
  );
}
