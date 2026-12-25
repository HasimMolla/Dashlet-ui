"use client";

import * as React from "react";
import { MultiSelect } from "@/components/dashlet/multi-select";

const people = [
  { value: "asha", label: "Asha Rao", hint: "Finance" },
  { value: "theo", label: "Theo Lind", hint: "Finance" },
  { value: "maya", label: "Maya Osei", hint: "Operations" },
  { value: "ken", label: "Ken Ito", hint: "Purchasing" },
  { value: "lucia", label: "Lucia Vega", hint: "Operations" },
  { value: "omar", label: "Omar Haddad", hint: "Purchasing" },
  { value: "ines", label: "Ines Duarte", hint: "People" },
  { value: "raj", label: "Raj Patel", hint: "Legal" },
  { value: "nora", label: "Nora Quinn", hint: "Legal" },
  { value: "bo", label: "Bo Chen", hint: "Finance" },
];

export default function Demo() {
  const [who, setWho] = React.useState(["asha", "maya", "raj"]);
  const missing = who.length < 2;
  return (
    <MultiSelect
      className="w-full max-w-md"
      label="Who can approve payments above $10,000?"
      placeholder="Search by name or team"
      options={people}
      limit={5}
      value={who}
      onChange={setWho}
      hint="Two of them sign each payment."
      error={missing ? "Choose at least two people." : undefined}
    />
  );
}
