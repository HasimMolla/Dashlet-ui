import { Leaderboard } from "@/components/dashlet/leaderboard";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  return (
    <Panel className="w-full max-w-md" title="Top readers" hint="Pages this month">
      <Leaderboard
        items={[
          { name: "Nora Quinn", note: "Class 8B", value: 1240, target: 1200, moved: 2 },
          { name: "Raj Patel", note: "Class 7A", value: 1105, target: 1200, moved: -1 },
          { name: "Ines Duarte", note: "Class 8B", value: 960, target: 1200, moved: -1 },
          { name: "Eli Stone", note: "Class 7C", value: 720, target: 1200 },
        ]}
      />
    </Panel>
  );
}
