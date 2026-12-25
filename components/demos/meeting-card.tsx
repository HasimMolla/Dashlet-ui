"use client";

import * as React from "react";
import { MeetingCard } from "@/components/dashlet/meeting-card";

export default function Demo() {
  const [booked, setBooked] = React.useState<string>();
  return (
    <MeetingCard
      className="w-full max-w-lg"
      title="Olive oil contract"
      length={45}
      people={[
        { name: "Theo Lind", place: "Stockholm", ahead: 0, from: 9, to: 17 },
        { name: "Nora Quinn", place: "Dublin", ahead: -1, from: 9, to: 17 },
        { name: "Omar Haddad", place: "Dubai", ahead: 3, from: 9, to: 18 },
        { name: "Ines Duarte", place: "São Paulo", ahead: -4, from: 9, to: 18 },
      ]}
      slots={[
        { id: "tue", day: "Tue 29 Dec", start: 13.5 },
        { id: "wed", day: "Wed 30 Dec", start: 10 },
        { id: "mon", day: "Mon 4 Jan", start: 15.5 },
      ]}
      booked={booked}
      onBook={setBooked}
      onCancel={() => setBooked(undefined)}
    />
  );
}
