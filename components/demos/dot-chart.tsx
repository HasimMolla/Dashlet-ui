import { DotChart } from "@/components/dashlet/dot-chart";
import { Panel } from "@/components/dashlet/panel";
import { percent } from "@/lib/dashlet";

export default function Demo() {
  return (
    <Panel className="w-full max-w-md" title="How people get to work" hint="Of 100">
      <DotChart
        label="How people get to work"
        format={percent}
        data={[
          { label: "Train", value: 46 },
          { label: "Bike", value: 27 },
          { label: "Car", value: 19 },
          { label: "On foot", value: 8 },
        ]}
      />
    </Panel>
  );
}
