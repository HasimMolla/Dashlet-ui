import { StatCard } from "@/components/dashlet/stat-card";

export default function Demo() {
  return (
    <div className="@container w-full max-w-2xl">
      <div className="grid gap-2.5 @sm:grid-cols-2">
        <StatCard
          label="Sales today"
          value="$48,210"
          delta={12.4}
          compare="vs last Friday"
          trend={[31, 34, 33, 38, 36, 41, 43, 48]}
        />
        <StatCard
          label="Orders"
          value="612"
          delta={8.1}
          compare="vs last Friday"
          trend={[520, 548, 531, 560, 574, 552, 566, 612]}
          trendType="bars"
        />
        <StatCard
          label="Sent back"
          value="1.8%"
          delta={0.4}
          good="down"
          deltaSuffix=" pts"
          compare="over 7 days"
          status="warn"
        />
        <StatCard label="Sent on time" value="94%" ring={94} compare="Goal is 96%" />
      </div>
    </div>
  );
}
