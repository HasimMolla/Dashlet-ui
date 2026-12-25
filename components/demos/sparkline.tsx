import { Panel } from "@/components/dashlet/panel";
import { Sparkline } from "@/components/dashlet/sparkline";

const rows = [
  {
    name: "Rotterdam",
    parcels: "8,412",
    trend: <Sparkline values={[61, 64, 63, 68, 70, 66, 72, 77, 74, 80, 79, 84]} />,
  },
  {
    name: "Hamburg",
    parcels: "6,038",
    trend: <Sparkline values={[70, 68, 71, 66, 64, 65, 61, 63, 60, 58, 61, 60]} fill />,
  },
  {
    name: "Gdansk",
    parcels: "3,175",
    trend: <Sparkline values={[18, 24, 21, 27, 25, 30, 22, 28, 33, 29, 35, 32]} type="bars" />,
  },
];

export default function Demo() {
  return (
    <Panel className="w-full max-w-sm" title="Parcels sorted" hint="Last 12 days">
      <ul className="-my-1 divide-y text-[13px]">
        {rows.map(r => (
          <li key={r.name} className="flex h-13 items-center gap-4">
            <span className="flex-1">{r.name}</span>
            {r.trend}
            <span className="font-figure w-12 text-right font-medium">{r.parcels}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
