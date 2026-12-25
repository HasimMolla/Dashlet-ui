"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { AtMarkIcon } from "@pikaicons/core-free";
import { Input } from "@/components/dashlet/input";

export default function Demo() {
  const [code, setCode] = React.useState("SPRING-7");
  return (
    <div className="w-full max-w-sm space-y-5">
      <Input
        label="Email"
        type="email"
        placeholder="you@example.com"
        before={<PikaIcon icon={AtMarkIcon} />}
        hint="For your ticket, nothing else"
      />
      <Input label="Weight" inputMode="decimal" defaultValue="12.5" after="kg" />
      <Input
        label="Discount code"
        value={code}
        onChange={e => setCode(e.target.value)}
        error={code === "SPRING-7" ? "This code ended on 30 April" : undefined}
      />
    </div>
  );
}
