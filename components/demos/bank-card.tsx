"use client";

import * as React from "react";
import { BankCard } from "@/components/dashlet/bank-card";
import { Switch } from "@/components/dashlet/switch";

export default function Demo() {
  const [frozen, setFrozen] = React.useState(false);
  return (
    <div className="w-full max-w-xs space-y-4">
      <BankCard
        label="Everyday"
        holder="Lucia Vega"
        last4="2207"
        expires="08/30"
        balance="$3,418.60"
        frozen={frozen}
      />
      <Switch
        label="Freeze this card"
        checked={frozen}
        onChange={e => setFrozen(e.target.checked)}
      />
    </div>
  );
}
