"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { BurgerMenuThreeIcon, GridDashboard02Icon } from "@pikaicons/core-free";
import { Segmented } from "@/components/dashlet/segmented";

export default function Demo() {
  const [span, setSpan] = React.useState("Week");
  const [view, setView] = React.useState<"grid" | "list">("grid");
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <Segmented
        label="Period"
        options={["Day", "Week", "Month", "Year"]}
        value={span}
        onChange={setSpan}
      />
      <Segmented
        label="Layout"
        size="md"
        value={view}
        onChange={setView}
        options={[
          {
            value: "grid",
            label: (
              <>
                <PikaIcon icon={GridDashboard02Icon} className="size-4" /> Grid
              </>
            ),
          },
          {
            value: "list",
            label: (
              <>
                <PikaIcon icon={BurgerMenuThreeIcon} className="size-4" /> List
              </>
            ),
          },
        ]}
      />
    </div>
  );
}
