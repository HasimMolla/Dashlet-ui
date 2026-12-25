"use client";

import * as React from "react";
import { Alert } from "@/components/dashlet/alert";
import { Button } from "@/components/dashlet/button";

export default function Demo() {
  const [open, setOpen] = React.useState(true);
  return (
    <div className="w-full max-w-xl space-y-3">
      {open && (
        <Alert status="good" title="Your seats are booked" onClose={() => setOpen(false)}>
          Row F, seats 11 and 12.
        </Alert>
      )}
      <Alert
        status="warn"
        title="Two people have not replied"
        action={
          <Button size="sm" variant="secondary">
            Remind them
          </Button>
        }
      />
      <Alert status="critical" title="The freezer is at -4°C and rising">
        It should stay below -18°C.
      </Alert>
      <Alert title="We close at 15:00 on 31 December" />
    </div>
  );
}
