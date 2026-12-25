"use client";

import * as React from "react";
import { DateRange } from "@/components/dashlet/date-range";

export default function Demo() {
  const [range, setRange] = React.useState({ from: "2026-12-01", to: "2026-12-25" });
  return <DateRange value={range} onChange={setRange} today="2026-12-25" />;
}
