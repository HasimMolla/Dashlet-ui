"use client";

import * as React from "react";
import { Avatar } from "@/components/dashlet/avatar";
import { ModelList, ModelPicker } from "@/components/dashlet/model-picker";

const models = [
  {
    name: "Atlas Large",
    note: "Contracts and hard sums",
    strength: 94,
    speed: 42,
    price: 15,
    context: 1_000_000,
  },
  {
    name: "Finch 3",
    note: "Code and tables",
    strength: 88,
    speed: 76,
    price: 6,
    context: 200_000,
  },
  {
    name: "Marlow 2",
    note: "Very long files",
    strength: 84,
    speed: 64,
    price: 3.2,
    context: 2_000_000,
  },
  {
    name: "Atlas Mini",
    note: "Everyday questions",
    strength: 81,
    speed: 118,
    price: 2.4,
    context: 400_000,
  },
  {
    name: "Finch 3 Light",
    note: "Sorting and tagging",
    strength: 70,
    speed: 210,
    price: 0.6,
    context: 128_000,
  },
];
const efforts = [
  { label: "Quick", tokens: 400 },
  { label: "Light", tokens: 900 },
  { label: "Balanced", tokens: 2_000 },
  { label: "Deep", tokens: 6_000 },
  { label: "Full", tokens: 15_000 },
];

/** A menu in a row, for one agent that needs another model than the rest. */
function Exception({ agent, model, step }: { agent: string; model: string; step: number }) {
  const [value, onChange] = React.useState(model);
  const [effort, onEffortChange] = React.useState(step);
  return (
    <li className="flex items-center gap-2.5 py-2 pr-2 pl-3">
      <Avatar name={agent} size="sm" />
      <span className="min-w-0 flex-1 truncate">{agent}</span>
      <ModelPicker {...{ models, value, onChange, efforts, effort, onEffortChange }} align="end" />
    </li>
  );
}

export default function Demo() {
  const [value, onChange] = React.useState("Atlas Mini");
  const [effort, onEffortChange] = React.useState(2);
  return (
    <div className="bg-tray ring-foreground/6 w-full max-w-md rounded-xl p-1.5 text-[13px] ring-1 ring-inset">
      <h3 className="px-3 pt-1.5 pb-2 font-medium">Model for every agent</h3>
      <div className="bg-card shadow-raised rounded-lg p-1.5">
        <ModelList {...{ models, value, onChange, efforts, effort, onEffortChange }} />
      </div>
      <h3 className="px-3 pt-3.5 pb-2 font-medium">Exceptions</h3>
      <ul className="bg-card shadow-raised divide-y rounded-lg">
        <Exception agent="Contract reader" model="Atlas Large" step={3} />
        <Exception agent="Ticket sorter" model="Finch 3 Light" step={0} />
      </ul>
    </div>
  );
}
