import { Panel } from "@/components/dashlet/panel";
import { StatementTable } from "@/components/dashlet/statement-table";

export default function Demo() {
  return (
    <Panel className="w-full max-w-2xl" title="Café, fourth quarter" hint="$" flush>
      <StatementTable
        label="Café profit and loss"
        columns={["Oct", "Nov", "Dec"]}
        rows={[
          {
            label: "Sales",
            values: [18200, 19400, 24100],
            budget: 22000,
            children: [
              { label: "Drinks", values: [11400, 12100, 14900], budget: 14000 },
              { label: "Food", values: [6800, 7300, 9200], budget: 8000 },
            ],
          },
          {
            label: "Costs",
            cost: true,
            values: [12900, 13300, 15800],
            budget: 15000,
            children: [
              { label: "Staff", cost: true, values: [7400, 7400, 8600], budget: 8200 },
              { label: "Supplies", cost: true, values: [5500, 5900, 7200], budget: 6800 },
            ],
          },
          { label: "Profit", total: true, values: [5300, 6100, 8300], budget: 7000 },
        ]}
      />
    </Panel>
  );
}
