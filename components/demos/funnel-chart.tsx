import { FunnelChart } from "@/components/dashlet/funnel-chart";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  return (
    <Panel className="w-full max-w-2xl" title="From visit to appointment">
      <FunnelChart
        label="From visit to appointment"
        data={[
          { label: "Visited", value: 8200 },
          { label: "Chose a doctor", value: 5120 },
          { label: "Picked a time", value: 3480 },
          { label: "Booked", value: 2910 },
        ]}
      />
    </Panel>
  );
}
