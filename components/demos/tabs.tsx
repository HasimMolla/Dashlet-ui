import { Panel } from "@/components/dashlet/panel";
import { Tabs } from "@/components/dashlet/tabs";

export default function Demo() {
  return (
    <Panel className="w-full max-w-lg">
      <Tabs
        label="Order 5521"
        tabs={[
          {
            id: "items",
            label: "Items",
            count: 3,
            content: <p className="text-[13px]">Two desk lamps and a moss pot.</p>,
          },
          {
            id: "delivery",
            label: "Delivery",
            content: <p className="text-[13px]">Arrives on Monday between 9 and 12.</p>,
          },
          {
            id: "invoice",
            label: "Invoice",
            content: <p className="text-[13px]">Paid by card on 24 December.</p>,
          },
        ]}
      />
    </Panel>
  );
}
