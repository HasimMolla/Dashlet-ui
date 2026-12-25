import { Panel } from "@/components/dashlet/panel";
import { RankChart } from "@/components/dashlet/rank-chart";

export default function Demo() {
  return (
    <Panel className="w-full max-w-2xl" title="League table" hint="Position after each round">
      <RankChart
        label="League position by round"
        focus="Otters"
        periods={["R1", "R2", "R3", "R4", "R5", "R6"]}
        items={[
          { label: "Otters", ranks: [5, 4, 4, 2, 1, 1] },
          { label: "Herons", ranks: [1, 1, 2, 1, 2, 3] },
          { label: "Badgers", ranks: [3, 2, 1, 3, 3, 2] },
          { label: "Foxes", ranks: [2, 3, 3, 4, 5, 4] },
          { label: "Hares", ranks: [4, 5, 5, 5, 4, 5] },
        ]}
      />
    </Panel>
  );
}
