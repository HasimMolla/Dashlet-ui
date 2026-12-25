import { DotMap } from "@/components/dashlet/dot-map";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  return (
    <Panel className="w-full max-w-3xl" title="Offices" hint="People" flush bodyClassName="p-2">
      <DotMap
        label="People per office"
        points={[
          { label: "Bengaluru", at: [77.6, 13], value: 420 },
          { label: "Lisbon", at: [-9.1, 38.7], value: 180 },
          { label: "Nairobi", at: [36.8, -1.3], value: 95 },
          { label: "São Paulo", at: [-46.6, -23.5], value: 130 },
          { label: "Osaka", at: [135.5, 34.7], value: 75 },
        ]}
        routes={[
          {
            label: "Parts shipment",
            from: [77.6, 13],
            to: [-9.1, 38.7],
            progress: 0.6,
            status: "warn",
          },
        ]}
      />
    </Panel>
  );
}
