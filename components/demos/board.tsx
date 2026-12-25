"use client";

import * as React from "react";
import { Board, type BoardCard } from "@/components/dashlet/board";

const start: BoardCard[] = [
  { id: "1", column: "in", title: "Red bicycle", note: "Flat rear tyre", owner: "Eli Stone" },
  { id: "2", column: "in", title: "Cargo bike", note: "Brakes squeal", owner: "Bo Chen" },
  { id: "3", column: "bench", title: "Folding bike", note: "New chain", owner: "Eli Stone" },
  { id: "4", column: "ready", title: "Child's bike", note: "Paid", owner: "Raj Patel" },
];

export default function Demo() {
  const [cards, setCards] = React.useState(start);
  return (
    <Board
      className="w-full max-w-3xl"
      columns={[
        { id: "in", label: "Came in" },
        { id: "bench", label: "On the bench", color: "var(--warn)" },
        { id: "ready", label: "Ready", color: "var(--good)" },
      ]}
      cards={cards}
      onMove={(id, column) => setCards(cards.map(c => (c.id === id ? { ...c, column } : c)))}
    />
  );
}
