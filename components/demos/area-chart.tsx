import { AreaChart } from "@/components/dashlet/area-chart";
import { Panel } from "@/components/dashlet/panel";

const months = [
  { month: "Jan", this: 412, last: 380 },
  { month: "Feb", this: 438, last: 402 },
  { month: "Mar", this: 521, last: 431 },
  { month: "Apr", this: 498, last: 470 },
  { month: "May", this: 587, last: 455 },
  { month: "Jun", this: 640, last: 512 },
  { month: "Jul", this: 618, last: 540 },
  { month: "Aug", this: 702, last: 561 },
];

export default function Demo() {
  return (
    <Panel className="w-full max-w-2xl" title="Bookings">
      <AreaChart
        label="Bookings per month"
        data={months}
        x="month"
        series={[
          { key: "this", label: "This year" },
          { key: "last", label: "Last year", color: "var(--muted-foreground)" },
        ]}
        reference={{ value: 600, label: "Goal" }}
      />
    </Panel>
  );
}
