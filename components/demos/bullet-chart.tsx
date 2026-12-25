import { BulletChart } from "@/components/dashlet/bullet-chart";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  return (
    <Panel className="w-full max-w-lg" title="Half-year targets">
      <BulletChart
        items={[
          { label: "New stores", value: 14, target: 12 },
          { label: "Staff trained", value: 268, target: 300 },
          { label: "Suppliers checked", value: 41, target: 60, note: "Two auditors on leave" },
        ]}
      />
    </Panel>
  );
}
