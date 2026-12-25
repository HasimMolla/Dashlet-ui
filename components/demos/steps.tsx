"use client";

import * as React from "react";
import { Button } from "@/components/dashlet/button";
import { Panel } from "@/components/dashlet/panel";
import { Steps } from "@/components/dashlet/steps";

const steps = [
  { label: "Quote", note: "18 Dec" },
  { label: "Approval", note: "21 Dec" },
  { label: "Delivery", note: "2 to 3 days" },
  { label: "Invoice" },
];

export default function Demo() {
  const [at, setAt] = React.useState(2);
  return (
    <Panel
      className="w-full max-w-xl"
      title="Order 48-2207"
      footer={
        <>
          <Button size="sm" variant="ghost" disabled={!at} onClick={() => setAt(at - 1)}>
            Step back
          </Button>
          <Button
            size="sm"
            className="ml-auto"
            disabled={at === steps.length}
            onClick={() => setAt(at + 1)}
          >
            {at === steps.length ? "All done" : `Finish ${steps[at].label.toLowerCase()}`}
          </Button>
        </>
      }
    >
      <Steps steps={steps} current={at} />
    </Panel>
  );
}
