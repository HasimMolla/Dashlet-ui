"use client";

import * as React from "react";
import { ChoiceCard } from "@/components/dashlet/choice-card";

export default function Demo() {
  const [chosen, setChosen] = React.useState<string>();
  return (
    <ChoiceCard
      className="w-full max-w-lg"
      title="40 crates of olive oil, Valencia to Gdańsk"
      hint="Needed by 8 January"
      criteria={["Price", "Arrives", "Collected", "Insured up to", "CO₂"]}
      best="rail"
      reason="arrives four days before you need the oil and costs $1,110 less than going by road."
      options={[
        {
          id: "road",
          name: "Kestrel",
          note: "By road",
          values: ["$2,980", { text: "30 Dec", mark: "best" }, "Today", "$20,000", "1.9 t"],
        },
        {
          id: "rail",
          name: "Norrail",
          note: "By rail",
          values: ["$1,870", "4 Jan", "Mon 28 Dec", "$20,000", "0.5 t"],
        },
        {
          id: "sea",
          name: "Baltline",
          note: "By sea",
          values: [
            { text: "$1,240", mark: "best" },
            { text: "13 Jan", mark: "bad" },
            "Tue 29 Dec",
            "$10,000",
            { text: "0.3 t", mark: "best" },
          ],
        },
      ]}
      verb="Book"
      note="Offers hold until Monday"
      chosen={chosen}
      onChoose={setChosen}
      onCancel={() => setChosen(undefined)}
    />
  );
}
