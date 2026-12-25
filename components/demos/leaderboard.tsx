"use client";

import { Leaderboard } from "@/components/dashlet/leaderboard";
import { Panel } from "@/components/dashlet/panel";
import { moneyShort } from "@/lib/dashlet";

export default function Demo() {
  return (
    <Panel className="w-full max-w-md" title="New contracts" hint="December, target $240K each">
      <Leaderboard
        format={moneyShort}
        items={[
          { name: "Nora Quinn", note: "Nordics", value: 248_000, target: 240_000, moved: 2 },
          { name: "Raj Patel", note: "India", value: 221_000, target: 240_000, moved: -1 },
          { name: "Ines Duarte", note: "Iberia", value: 192_000, target: 240_000, moved: -1 },
          { name: "Eli Stone", note: "Benelux", value: 144_000, target: 240_000 },
        ]}
      />
    </Panel>
  );
}
