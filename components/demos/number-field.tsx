"use client";

import * as React from "react";
import { NumberField } from "@/components/dashlet/number-field";
import { Panel } from "@/components/dashlet/panel";
import { money } from "@/lib/dashlet";

const sold = 24;
const delivery = 7;

export default function Demo() {
  const [below, setBelow] = React.useState(240);
  const [amount, setAmount] = React.useState(600);
  const [price, setPrice] = React.useState(4.85);
  const days = Math.floor(below / sold);
  return (
    <Panel
      className="w-full max-w-md"
      title="Filter cartridge FC-20"
      hint="312 boxes in stock"
      footer={
        <>
          Each order costs
          <span className="text-foreground font-figure ml-auto font-medium">
            {money(amount * price, 2)}
          </span>
        </>
      }
    >
      <div className="@container">
        <div className="grid gap-4 @sm:grid-cols-2">
          <NumberField
            className="@sm:col-span-2"
            label="Order more below"
            unit="boxes"
            min={0}
            max={2000}
            step={12}
            value={below}
            onChange={setBelow}
            hint={`Lasts ${days} days at ${sold} boxes a day. Delivery takes ${delivery}.`}
            error={
              days < delivery
                ? `Lasts ${days} days at ${sold} boxes a day, and delivery takes ${delivery}.`
                : undefined
            }
          />
          <NumberField
            label="Amount to order"
            unit="boxes"
            min={12}
            max={5000}
            step={12}
            value={amount}
            onChange={setAmount}
          />
          <NumberField
            label="Price per box"
            unit="USD"
            min={0}
            step={0.05}
            value={price}
            onChange={setPrice}
          />
        </div>
      </div>
    </Panel>
  );
}
