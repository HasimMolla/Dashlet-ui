"use client";

import * as React from "react";
import { Button } from "@/components/dashlet/button";
import { Panel } from "@/components/dashlet/panel";
import { Progress } from "@/components/dashlet/progress";
import { number } from "@/lib/dashlet";

const lines = 1860;

export default function Demo() {
  const [done, setDone] = React.useState(1284);
  const [running, setRunning] = React.useState(false);
  const going = running && done < lines;
  React.useEffect(() => {
    if (!going) return;
    const next = setInterval(() => setDone(n => Math.min(lines, n + 32)), 250);
    return () => clearInterval(next);
  }, [going]);
  return (
    <Panel
      className="w-full max-w-md"
      title="December close"
      hint="Kite Logistics"
      bodyClassName="grid gap-5"
      action={
        <Button
          size="sm"
          variant="secondary"
          disabled={done === lines}
          onClick={() => setRunning(!running)}
        >
          {going ? "Pause import" : "Resume import"}
        </Button>
      }
    >
      <Progress
        label="Bank lines"
        value={done}
        max={lines}
        format={(v, max) => `${number(v)} of ${number(max)}`}
        status={done === lines ? "good" : undefined}
        hint={
          done === lines ? "All lines are in" : going ? "Reading the December statement" : "Paused"
        }
      />
      <Progress
        label="Closing tasks"
        value={5}
        max={8}
        segments={8}
        format={(v, max) => `${v} of ${max}`}
        hint="Next: accrued holiday pay, Ines Duarte"
      />
      <Progress label="Card payments" hint="Waiting for the file from Tidewater Bank" />
    </Panel>
  );
}
