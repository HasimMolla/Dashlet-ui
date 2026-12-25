import { Panel } from "@/components/dashlet/panel";
import { Tank } from "@/components/dashlet/tank";

const litres = (v: number) => `${(v / 1000).toFixed(1)}k`;

export default function Demo() {
  return (
    <Panel
      className="w-full max-w-md"
      title="Diesel in the depots"
      hint="Litres, tanks of 40,000"
      bodyClassName="flex justify-between gap-2"
    >
      <Tank label="Rotterdam" value={31_200} max={40_000} format={litres} />
      <Tank label="Hamburg" value={22_800} max={40_000} format={litres} />
      <Tank label="Bergen" value={9_400} max={40_000} format={litres} warnBelow={10_000} />
      <Tank
        label="Gdansk"
        value={3_600}
        max={40_000}
        format={litres}
        warnBelow={10_000}
        criticalBelow={4_000}
      />
    </Panel>
  );
}
