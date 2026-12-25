"use client";

import * as React from "react";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { Panel } from "@/components/dashlet/panel";
import { toast, Toaster } from "@/components/dashlet/toast";

export default function Demo() {
  const [state, setState] = React.useState<"Draft" | "Sent" | "Archived">("Draft");
  const move = (to: typeof state) => {
    const from = state;
    setState(to);
    toast(to === "Sent" ? "Invoice sent" : "Invoice archived", {
      tone: "good",
      description:
        to === "Sent" ? "accounts@harborfoods.example has it" : "Find it under Archive for 7 years",
      action: { label: "Undo", onClick: () => setState(from) },
    });
  };
  const charge = () =>
    toast("The card was declined", {
      tone: "critical",
      description: "Tidewater Bank says: limit reached",
      action: { label: "Try again", onClick: charge },
    });
  return (
    <>
      <Panel
        className="w-full max-w-md"
        title="Invoice INV-2318"
        hint="Harbor Foods"
        action={<Badge tone={state === "Sent" ? "good" : "neutral"}>{state}</Badge>}
      >
        <p className="font-display text-2xl font-medium tracking-tight tabular-nums">$4,180.00</p>
        <p className="text-muted-foreground mt-1 text-xs">Due on Friday 8 January</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" disabled={state !== "Draft"} onClick={() => move("Sent")}>
            Send invoice
          </Button>
          <Button size="sm" variant="secondary" onClick={charge}>
            Charge the card
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={state === "Archived"}
            onClick={() => move("Archived")}
          >
            Archive
          </Button>
        </div>
      </Panel>
      <Toaster />
    </>
  );
}
