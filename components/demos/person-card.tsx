"use client";

import * as React from "react";
import { Button } from "@/components/dashlet/button";
import { PersonCard } from "@/components/dashlet/person-card";

export default function Demo() {
  const [mine, setMine] = React.useState(false);
  return (
    <PersonCard
      className="w-full max-w-sm"
      name="Lucia Vega"
      role="Head of purchasing, Harbor Foods"
      status="good"
      facts={[
        { label: "Orders", value: "128" },
        { label: "Open quotes", value: "3" },
        { label: "Owner", value: mine ? "You" : "Ken Ito" },
      ]}
    >
      <Button size="sm" onClick={() => setMine(!mine)}>
        {mine ? "Give back to Ken Ito" : "Take over"}
      </Button>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => window.open("mailto:lucia.vega@harborfoods.example")}
      >
        Write an email
      </Button>
    </PersonCard>
  );
}
