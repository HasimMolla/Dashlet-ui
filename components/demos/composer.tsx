"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { CalendarIcon, DatabaseIcon, File02Icon } from "@pikaicons/core-free";
import { Composer, type ContextItem } from "@/components/dashlet/composer";
import { Loader } from "@/components/dashlet/loader";
import { Select } from "@/components/dashlet/select";
import { Thread } from "@/components/dashlet/thread";

const icons = { table: DatabaseIcon, file: File02Icon, range: CalendarIcon };
const all: ContextItem[] = [
  { id: "invoices", kind: "table", label: "Invoices", note: "2,418 rows" },
  { id: "december", kind: "range", label: "1 to 25 December" },
  { id: "customers", kind: "table", label: "Customers", note: "312 rows" },
  { id: "terms", kind: "file", label: "payment-terms.pdf", note: "4 pages" },
];
const answers: Record<string, string> = {
  "Who pays late?":
    "14 customers paid late this month. Volt Garage was the slowest: its $6,320 came 41 days after the due date.",
  "What is still open?":
    "38 invoices are open, $94,150 in all. $21,400 of that is due before the end of the year.",
  "Compare with November":
    "You have billed $318,200 so far, 6% more than by 25 November. The average invoice grew from $1,840 to $1,960.",
};

export default function Demo() {
  const [context, setContext] = React.useState(all.slice(0, 2));
  const [model, setModel] = React.useState("Atlas Mini");
  const [asked, setAsked] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (!busy) return;
    const id = setTimeout(() => setBusy(false), 2600);
    return () => clearTimeout(id);
  }, [busy]);

  return (
    <div className="w-full max-w-xl space-y-5">
      {asked && (
        <Thread
          label="Conversation"
          messages={[
            { from: "Omar Haddad", text: asked, mine: true },
            {
              from: model,
              text: busy ? (
                <span className="flex items-center gap-2">
                  <Loader className="size-3.5" />
                  Reading {context.map(c => c.label).join(", ") || "your question"}
                </span>
              ) : (
                (answers[asked] ?? "This is a demo without a model. Connect one to get an answer.")
              ),
            },
          ]}
        />
      )}
      <Composer
        placeholder="Ask about your invoices"
        context={context}
        onRemove={id => setContext(context.filter(c => c.id !== id))}
        attach={all.map(c => ({
          label: c.label,
          hint: c.note,
          icon: <PikaIcon icon={icons[c.kind]} />,
          disabled: context.includes(c),
          onSelect: () => setContext([...context, c]),
        }))}
        model={
          <Select
            label="Model"
            inline
            size="sm"
            options={["Atlas Mini", "Atlas Large", "Finch 3"]}
            value={model}
            onChange={e => setModel(e.target.value)}
          />
        }
        suggestions={Object.keys(answers).filter(q => q !== asked)}
        busy={busy}
        onSend={text => {
          setAsked(text);
          setBusy(true);
        }}
        onStop={() => setBusy(false)}
      />
    </div>
  );
}
