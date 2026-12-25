import { BlockChart } from "@/components/dashlet/block-chart";
import { Panel } from "@/components/dashlet/panel";
import { moneyShort } from "@/lib/dashlet";

export default function Demo() {
  return (
    <Panel className="w-full max-w-lg" title="Sales by day" hint="This week">
      <BlockChart
        label="Sales by day"
        columns={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]}
        rows={[{ label: "Sales", values: [4200, 5100, 3800, 6400, 9200, 7600] }]}
        format={moneyShort}
      />
    </Panel>
  );
}
