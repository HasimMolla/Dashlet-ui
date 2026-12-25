"use client";

import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { DataTable } from "@/components/dashlet/data-table";
import { Panel } from "@/components/dashlet/panel";

const books = [
  { id: "b1", title: "The Salt Road", author: "N. Quinn", shelf: "Travel", copies: 4, state: "In" },
  { id: "b2", title: "Small Engines", author: "B. Chen", shelf: "Repair", copies: 1, state: "Out" },
  { id: "b3", title: "Monsoon Kitchen", author: "A. Rao", shelf: "Food", copies: 7, state: "In" },
  { id: "b4", title: "Night Trains", author: "T. Lind", shelf: "Travel", copies: 2, state: "Late" },
  {
    id: "b5",
    title: "A Field Guide to Moss",
    author: "E. Stone",
    shelf: "Nature",
    copies: 3,
    state: "In",
  },
  { id: "b6", title: "Bread at Six", author: "M. Osei", shelf: "Food", copies: 5, state: "Out" },
  { id: "b7", title: "Tide Tables", author: "I. Duarte", shelf: "Nature", copies: 2, state: "In" },
];
const tone = { In: "good", Out: "neutral", Late: "critical" } as const;

export default function Demo() {
  return (
    <Panel className="w-full max-w-3xl" title="Library" flush>
      <DataTable
        label="Books"
        search="Search books"
        pageSize={5}
        exportName="books"
        rows={books}
        bulk={(picked, clear) => (
          <Button size="sm" variant="secondary" onClick={clear}>
            Lend {picked.length}
          </Button>
        )}
        columns={[
          { key: "title", label: "Title" },
          { key: "author", label: "Author", hideBelow: "md" },
          { key: "shelf", label: "Shelf", filter: true, hideBelow: "sm" },
          {
            key: "state",
            label: "State",
            filter: true,
            cell: b => <Badge tone={tone[b.state as keyof typeof tone]}>{b.state}</Badge>,
          },
          { key: "copies", label: "Copies", align: "right" },
        ]}
      />
    </Panel>
  );
}
