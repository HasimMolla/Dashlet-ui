"use client";

import * as React from "react";
import { Button } from "@/components/dashlet/button";
import { Calendar, type Range } from "@/components/dashlet/calendar";

const daysOff = [
  { day: "2026-12-25", label: "Christmas Day" },
  { day: "2026-12-28", label: "Boxing Day in lieu" },
  { day: "2027-01-01", label: "New Year's Day" },
];
const left = 11;

/** Weekends and public holidays do not use up leave. */
const workdays = ({ from, to }: Range) => {
  let count = 0;
  for (let t = Date.parse(from); t <= Date.parse(to); t += 864e5) {
    const day = new Date(t);
    const off = daysOff.some(d => d.day === day.toISOString().slice(0, 10));
    if (day.getUTCDay() % 6 && !off) count++;
  }
  return count;
};
const show = (day: string) =>
  new Date(day).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });

export default function Demo() {
  const [leave, setLeave] = React.useState<Range>({ from: "2026-12-29", to: "2027-01-05" });
  const [asked, setAsked] = React.useState(false);
  const days = workdays(leave);
  return (
    <div className="bg-tray ring-foreground/6 w-full max-w-88 rounded-xl p-1.5 ring-1 ring-inset">
      <div className="bg-card shadow-raised rounded-lg p-3">
        <Calendar
          range
          weekNumbers
          today="2026-12-25"
          max="2027-12-31"
          daysOff={daysOff}
          value={leave}
          onChange={range => {
            setLeave(range);
            setAsked(false);
          }}
        />
      </div>
      <div className="flex items-center gap-3 px-3 py-2.5 text-[13px]">
        <div className="min-w-0 flex-1" aria-live="polite">
          <p className="font-medium">
            {days} {days === 1 ? "day" : "days"} of leave
          </p>
          <p className="text-muted-foreground text-xs">
            {asked
              ? "Sent to Theo Lind"
              : days > left
                ? `You have ${left} days left this year`
                : `${show(leave.from)} to ${show(leave.to)}`}
          </p>
        </div>
        <Button disabled={asked || !days || days > left} onClick={() => setAsked(true)}>
          Ask for leave
        </Button>
      </div>
    </div>
  );
}
