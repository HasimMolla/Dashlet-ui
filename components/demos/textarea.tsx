"use client";

import * as React from "react";
import { Button } from "@/components/dashlet/button";
import { Panel } from "@/components/dashlet/panel";
import { Textarea } from "@/components/dashlet/textarea";

export default function Demo() {
  const [reason, setReason] = React.useState(
    "The lamp arrived with a cracked shade. Lena sent two photos, and the courier has confirmed the damage.",
  );
  const [state, setState] = React.useState<"writing" | "missing" | "sent">("writing");
  return (
    <Panel
      className="w-full max-w-md"
      title="Refund for order 10482"
      hint="$95.00"
      bodyClassName="grid gap-4"
    >
      <Textarea
        label="Reason"
        hint="Printed on the credit note."
        error={state === "missing" ? "Write what was wrong with the goods." : undefined}
        maxLength={240}
        value={reason}
        onChange={e => {
          setReason(e.target.value);
          setState("writing");
        }}
      />
      <div className="flex items-center gap-2">
        <p className="text-muted-foreground flex-1 text-xs" aria-live="polite">
          {state === "sent" && "Refund sent to Lena Fox"}
        </p>
        <Button onClick={() => setState(reason.trim() ? "sent" : "missing")}>Send refund</Button>
      </div>
    </Panel>
  );
}
