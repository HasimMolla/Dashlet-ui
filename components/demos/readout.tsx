"use client";

import * as React from "react";
import { Button } from "@/components/dashlet/button";
import { Panel } from "@/components/dashlet/panel";
import { Readout } from "@/components/dashlet/readout";

export default function Demo() {
  const [called, setCalled] = React.useState(0);
  const waiting = 12 - called;
  return (
    <Panel className="w-full max-w-md" title="Service desk" hint="Counter 3">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4 text-xs" aria-live="polite">
        <div>
          <p className="text-muted-foreground mb-1.5">Now at the counter</p>
          <Readout label="Now at the counter" value={`B${148 + called}`} dotClassName="h-9" />
        </div>
        <div>
          <p className="text-muted-foreground mb-1.5">Waiting</p>
          <Readout label="Waiting" value={String(waiting)} chars={2} />
        </div>
        <Button className="ml-auto" disabled={!waiting} onClick={() => setCalled(called + 1)}>
          Call next
        </Button>
      </div>
    </Panel>
  );
}
