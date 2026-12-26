"use client";

import * as React from "react";
import { MonthCalendar, type CalendarEvent } from "@/components/dashlet/month-calendar";

const start: CalendarEvent[] = [
  { id: "a", day: "2026-12-02", label: "Stock count", time: "08:00", color: 1 },
  { id: "b", day: "2026-12-04", label: "Demo for Volt Garage", time: "14:00", color: 2 },
  { id: "c", day: "2026-12-08", label: "Team lunch", time: "12:30", color: 3 },
  { id: "d", day: "2026-12-10", label: "Pay run", color: 4 },
  { id: "e", day: "2026-12-10", label: "Board meeting", time: "10:00", color: 1 },
  { id: "f", day: "2026-12-15", label: "Offer for Kestrel", time: "09:30", color: 2 },
  { id: "g", day: "2026-12-17", label: "Interview", time: "11:00", color: 3 },
  { id: "h", day: "2026-12-17", label: "Interview", time: "13:00", color: 3 },
  { id: "i", day: "2026-12-17", label: "Release 4.2", time: "16:00", color: 1 },
  { id: "j", day: "2026-12-17", label: "Call with Nora", time: "17:00", color: 2 },
  { id: "k", day: "2026-12-22", label: "Invoices go out", color: 4 },
  { id: "l", day: "2026-12-25", label: "Closed", color: 3 },
  { id: "m", day: "2026-12-30", label: "Year review", time: "15:00", color: 1 },
];

export default function Demo() {
  const [events, setEvents] = React.useState(start);
  return (
    <MonthCalendar
      className="max-w-4xl"
      today="2026-12-17"
      events={events}
      onAdd={day =>
        setEvents(list => [...list, { id: `new-${list.length}`, day, label: "New event" }])
      }
    />
  );
}
