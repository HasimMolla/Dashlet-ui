"use client";

import * as React from "react";
import { FilterBar } from "@/components/dashlet/filter-bar";

export default function Demo() {
  const [value, setValue] = React.useState<Record<string, string[]>>({ type: ["Flat"] });
  return (
    <FilterBar
      className="w-full max-w-xl"
      value={value}
      onChange={setValue}
      filters={[
        { key: "type", label: "Type", options: ["Flat", "House", "Studio"] },
        { key: "area", label: "Area", options: ["Centre", "Riverside", "Old town", "Hills"] },
        { key: "has", label: "Has", options: ["Balcony", "Lift", "Parking"] },
      ]}
    />
  );
}
