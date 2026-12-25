"use client";

import * as React from "react";
import { Slider } from "@/components/dashlet/slider";

export default function Demo() {
  const [guests, setGuests] = React.useState(40);
  return (
    <div className="w-full max-w-sm">
      <Slider
        label="Guests"
        min={10}
        max={120}
        step={5}
        value={guests}
        onChange={e => setGuests(Number(e.target.value))}
        valueText={`${guests} people`}
      />
      <p className="text-muted-foreground mt-4 text-[13px]">
        You need {Math.ceil(guests / 8)} tables.
      </p>
    </div>
  );
}
