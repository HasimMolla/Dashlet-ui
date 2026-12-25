"use client";

import * as React from "react";
import { Mascot, type Mood, type Outfit } from "@/components/dashlet/mascot";
import { Segmented } from "@/components/dashlet/segmented";

const moods: Mood[] = ["idle", "happy", "busy", "alert", "lost", "sleep"];
const outfits = ["none", "santa", "party", "builder", "grad"] as const;

export default function Demo() {
  const [mood, setMood] = React.useState<Mood>("idle");
  const [outfit, setOutfit] = React.useState<(typeof outfits)[number]>("none");
  return (
    <div className="flex flex-col items-center gap-3 pt-16">
      <Mascot
        mood={mood}
        outfit={outfit === "none" ? undefined : (outfit as Outfit)}
        className="mb-8 w-42 cursor-pointer"
      />
      <Segmented label="Mood" options={moods} value={mood} onChange={setMood} />
      <Segmented label="Outfit" options={outfits} value={outfit} onChange={setOutfit} />
    </div>
  );
}
