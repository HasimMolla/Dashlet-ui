"use client";

import * as React from "react";
import { Checkbox } from "@/components/dashlet/checkbox";

const rooms = ["Kitchen", "Hall", "Study"];

export default function Demo() {
  const [on, setOn] = React.useState(["Kitchen"]);
  const toggle = (r: string) => setOn(on.includes(r) ? on.filter(o => o !== r) : [...on, r]);
  return (
    <div className="flex flex-col items-start gap-3">
      <Checkbox
        label="Clean every room"
        checked={on.length === rooms.length}
        indeterminate={on.length > 0 && on.length < rooms.length}
        onChange={() => setOn(on.length === rooms.length ? [] : rooms)}
      />
      <div className="flex flex-col items-start gap-3 pl-7">
        {rooms.map(r => (
          <Checkbox key={r} label={r} checked={on.includes(r)} onChange={() => toggle(r)} />
        ))}
      </div>
    </div>
  );
}
