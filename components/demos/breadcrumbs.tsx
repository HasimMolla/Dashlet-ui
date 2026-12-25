"use client";

import * as React from "react";
import { Breadcrumbs } from "@/components/dashlet/breadcrumbs";
import { Segmented } from "@/components/dashlet/segmented";

const path = ["Customers", "Europe", "Harbor Foods", "Contracts", "Cold storage 2027"];

export default function Demo() {
  const [room, setRoom] = React.useState<"Wide" | "Narrow">("Wide");
  const [depth, setDepth] = React.useState(path.length);
  return (
    <div className="grid w-full max-w-xl gap-4">
      <div
        className={`bg-card shadow-raised flex h-11 items-center rounded-lg px-2.5 transition-[width] duration-250 motion-reduce:transition-none ${room === "Wide" ? "w-full" : "w-76"}`}
      >
        <Breadcrumbs
          items={path
            .slice(0, depth)
            .map((label, i) => ({ label, onSelect: () => setDepth(i + 1) }))}
        />
      </div>
      <div className="flex items-center gap-3">
        <Segmented
          label="Room for the path"
          options={["Wide", "Narrow"]}
          value={room}
          onChange={setRoom}
        />
        {depth < path.length && (
          <button
            type="button"
            className="text-primary-text rounded-xs text-xs font-medium hover:underline"
            onClick={() => setDepth(path.length)}
          >
            Back to the contract
          </button>
        )}
      </div>
    </div>
  );
}
