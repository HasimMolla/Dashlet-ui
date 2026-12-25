import { StatCard } from "@/components/dashlet/stat-card";

export default function Demo() {
  return (
    <div className="grid w-full max-w-3xl gap-2.5 sm:grid-cols-3">
      <StatCard
        label="Sales today"
        value="$8,420"
        delta={12.4}
        compare="vs last Friday"
        trend={[4, 6, 5, 7, 8, 7, 9, 11]}
      />
      <StatCard
        label="Refunds"
        value="1.8%"
        delta={0.4}
        good="down"
        deltaSuffix=" pts"
        status="warn"
        trend={[3, 2, 4, 3, 5, 6]}
        trendType="bars"
      />
      <StatCard label="In the shop" value="37" readout compare="people right now" />
    </div>
  );
}
