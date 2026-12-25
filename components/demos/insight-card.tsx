"use client";

import * as React from "react";
import { Button } from "@/components/dashlet/button";
import { InsightCard } from "@/components/dashlet/insight-card";

export default function Demo() {
  const [on, setOn] = React.useState(false);
  return (
    <InsightCard
      className="w-full max-w-lg"
      mood="happy"
      title="Invoices sent on a Monday are paid four days sooner."
      action={
        <Button size="sm" variant="secondary" onClick={() => setOn(!on)}>
          {on ? "Send every day again" : "Send on Mondays"}
        </Button>
      }
    >
      {on
        ? "New invoices now wait for the next Monday, 28 December."
        : "27 days on average, against 31 for the rest of the week. Based on 1,248 invoices."}
    </InsightCard>
  );
}
