import { DonutChart } from "@/components/dashlet/donut-chart";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  return (
    <Panel className="w-full max-w-md" title="How people pay">
      <DonutChart
        label="How people pay"
        caption="payments"
        data={[
          { label: "Phone", value: 5820 },
          { label: "Card", value: 2410 },
          { label: "Cash", value: 960 },
          { label: "Bank transfer", value: 310 },
        ]}
      />
    </Panel>
  );
}
