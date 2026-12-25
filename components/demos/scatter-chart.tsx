import { Panel } from "@/components/dashlet/panel";
import { ScatterChart } from "@/components/dashlet/scatter-chart";

export default function Demo() {
  return (
    <Panel className="w-full max-w-2xl" title="Flats for sale" hint="Bubble size is age">
      <ScatterChart
        label="Flats by size and price"
        xLabel="Size, m²"
        yLabel="Price"
        sizeLabel="Years old"
        yFormat={v => `$${v}K`}
        data={[
          { label: "Lake Road 4", x: 42, y: 210, size: 30, group: "Centre" },
          { label: "Mill Lane 9", x: 58, y: 262, size: 12, group: "Centre" },
          { label: "Park View 2", x: 71, y: 385, size: 4, group: "Centre" },
          { label: "Old Mint 11", x: 96, y: 468, size: 45, group: "Centre" },
          { label: "Fern Hill 3", x: 64, y: 178, size: 18, group: "Suburbs" },
          { label: "Oak Close 7", x: 88, y: 236, size: 9, group: "Suburbs" },
          { label: "Station Rd 21", x: 110, y: 274, size: 38, group: "Suburbs" },
          { label: "Orchard 5", x: 124, y: 342, size: 6, group: "Suburbs" },
        ]}
      />
    </Panel>
  );
}
