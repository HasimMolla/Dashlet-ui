import { DayDial } from "@/components/dashlet/day-dial";
import { Panel } from "@/components/dashlet/panel";

const use = [
  18, 16, 15, 15, 17, 24, 38, 52, 49, 44, 42, 45, 51, 48, 43, 46, 58, 71, 78, 74, 61, 45, 32, 22,
];

export default function Demo() {
  return (
    <Panel className="w-full max-w-sm" title="Power used" hint="Yesterday">
      <DayDial label="Power used" values={use} format={v => `${v} kW`} now={18.4} />
    </Panel>
  );
}
