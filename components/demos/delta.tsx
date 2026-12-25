import { Delta } from "@/components/dashlet/delta";
import { Panel } from "@/components/dashlet/panel";

const rows = [
  { label: "Orders", value: "4,812", delta: <Delta value={12.4} /> },
  { label: "Cancelled orders", value: "96", delta: <Delta value={3.1} good="down" /> },
  {
    label: "First reply",
    value: "14 min",
    delta: <Delta value={-8} good="down" suffix=" min" digits={0} />,
  },
  { label: "Staff on shift", value: "38", delta: <Delta value={0} digits={0} suffix="" /> },
];

export default function Demo() {
  return (
    <Panel className="w-full max-w-sm" title="Today" hint="Against last Friday">
      <dl className="-my-1 divide-y text-[13px]">
        {rows.map(r => (
          <div key={r.label} className="flex h-9 items-center">
            <dt className="text-muted-foreground flex-1">{r.label}</dt>
            <dd className="font-figure font-medium">{r.value}</dd>
            <dd className="w-20 text-right">{r.delta}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
