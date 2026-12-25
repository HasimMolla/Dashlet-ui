"use client";

import * as React from "react";
import { Button } from "@/components/dashlet/button";
import { Steps } from "@/components/dashlet/steps";

const steps = [
  { label: "Address" },
  { label: "Delivery", note: "2 to 3 days" },
  { label: "Payment" },
  { label: "Done" },
];

export default function Demo() {
  const [at, setAt] = React.useState(1);
  return (
    <div className="w-full max-w-xl space-y-6">
      <Steps steps={steps} current={at} />
      <div className="flex justify-between">
        <Button variant="secondary" disabled={at === 0} onClick={() => setAt(at - 1)}>
          Back
        </Button>
        <Button disabled={at === steps.length} onClick={() => setAt(at + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}
