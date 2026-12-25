"use client";

import { Tank } from "@/components/dashlet/tank";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-8">
      <Tank label="Rainwater" value={3400} max={5000} format={v => `${v / 1000}k L`} />
      <Tank label="Diesel" value={21} warnBelow={25} criticalBelow={10} />
      <Tank label="Ink" value={6} warnBelow={25} criticalBelow={10} />
    </div>
  );
}
