import { Heatmap } from "@/components/dashlet/heatmap";
import { Panel } from "@/components/dashlet/panel";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const hours = ["06", "08", "10", "12", "14", "16", "18", "20"];
const values = days.map((_, d) =>
  hours.map((_, h) =>
    Math.round(
      (d > 4 ? 40 : 62) * Math.exp(-((h - (d > 4 ? 3 : 6)) ** 2) / 7) + ((d * 5 + h * 3) % 9),
    ),
  ),
);

export default function Demo() {
  return (
    <Panel className="w-full max-w-2xl" title="People in the gym" hint="Average per hour">
      <Heatmap label="People in the gym" rows={days} columns={hours} values={values} print />
    </Panel>
  );
}
