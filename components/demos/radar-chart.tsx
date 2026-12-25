import { Panel } from "@/components/dashlet/panel";
import { RadarChart } from "@/components/dashlet/radar-chart";

export default function Demo() {
  return (
    <Panel className="w-full max-w-md" title="Coffee tasting">
      <RadarChart
        label="Coffee tasting scores"
        max={10}
        series={[
          { key: "coorg", label: "Coorg" },
          { key: "araku", label: "Araku" },
        ]}
        data={[
          { label: "Aroma", coorg: 8, araku: 9 },
          { label: "Body", coorg: 9, araku: 6 },
          { label: "Sweet", coorg: 6, araku: 8 },
          { label: "Bright", coorg: 4, araku: 9 },
          { label: "Finish", coorg: 8, araku: 7 },
        ]}
      />
    </Panel>
  );
}
