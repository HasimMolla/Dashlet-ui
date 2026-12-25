"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { LockCloseIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/dashlet/checkbox";
import { Panel, type PanelProps } from "@/components/dashlet/panel";
import { SaveBar } from "@/components/dashlet/settings-list";

export interface PermissionTableProps extends Omit<PanelProps, "title" | "children"> {
  label?: string;
  roles: {
    id: string;
    name: string;
    /** How many people have it, or another short fact. */
    note?: string;
    /** May do everything, and cannot be changed. */
    locked?: boolean;
  }[];
  groups: { label: string; items: { id: string; label: string }[] }[];
  /** What each role may do now: permission ids by role id. */
  value: Record<string, string[]>;
  /** Called with the permissions of every role, changed or unchanged. */
  onSave: (value: Record<string, string[]>) => void;
}

/** Who may do what: roles across, permissions down. Changed boxes stay marked until they are saved. */
export function PermissionTable({
  label = "Permissions",
  roles,
  groups,
  value,
  onSave,
  ...props
}: PermissionTableProps) {
  const [edits, setEdits] = React.useState<Record<string, boolean>>({});
  const saved = (role: string, item: string) => !!value[role]?.includes(item);
  const key = (role: string, item: string) => `${role} ${item}`;
  const has = (role: string, item: string) => edits[key(role, item)] ?? saved(role, item);
  const changed = (role: string, item: string) => has(role, item) !== saved(role, item);
  const set = (role: string, items: { id: string }[], on: boolean) =>
    setEdits({ ...edits, ...Object.fromEntries(items.map(i => [key(role, i.id), on])) });

  const open = roles.filter(r => !r.locked);
  const all = groups.flatMap(g => g.items);
  const count = open.flatMap(r => all.filter(i => changed(r.id, i.id))).length;
  const save = () =>
    onSave({
      ...value,
      ...Object.fromEntries(open.map(r => [r.id, all.filter(i => has(r.id, i.id)).map(i => i.id)])),
    });

  const first = "sticky left-0 z-10 pr-3 pl-4 text-left shadow-[1px_0_0_var(--border)]";
  return (
    <Panel flush {...props}>
      <div className="overflow-x-auto text-[13px]">
        <table className="w-full border-separate border-spacing-0">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr className="h-14">
              <th scope="col" className={cn(first, "bg-card font-medium")}>
                {label}
              </th>
              {roles.map(r => (
                <th key={r.id} scope="col" className="min-w-20 px-2 font-medium">
                  <span className="flex items-center justify-center gap-1">
                    {r.name}
                    {r.locked && (
                      <PikaIcon
                        icon={LockCloseIcon}
                        aria-label="Cannot be changed"
                        className="text-muted-foreground size-3.5"
                      />
                    )}
                  </span>
                  {r.note && (
                    <span className="text-muted-foreground block text-xs font-normal">
                      {r.note}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map(g => (
            <tbody key={g.label}>
              <tr className="*:bg-tray h-9 *:border-y">
                <th
                  scope="rowgroup"
                  className={cn(first, "text-muted-foreground text-xs font-medium")}
                >
                  {g.label}
                </th>
                {roles.map(r => {
                  const on = r.locked
                    ? g.items.length
                    : g.items.filter(i => has(r.id, i.id)).length;
                  return (
                    <td key={r.id} className="text-center">
                      <Checkbox
                        aria-label={`${g.label}: everything, ${r.name}`}
                        disabled={r.locked}
                        checked={on === g.items.length}
                        indeterminate={on > 0 && on < g.items.length}
                        onChange={() => set(r.id, g.items, on < g.items.length)}
                        className="align-middle"
                      />
                    </td>
                  );
                })}
              </tr>
              {g.items.map(i => (
                <tr key={i.id} className="group h-10 not-last:*:border-b">
                  <th
                    scope="row"
                    className={cn(
                      first,
                      "bg-card group-hover:bg-muted min-w-36 py-2 font-normal transition-colors",
                    )}
                  >
                    {i.label}
                  </th>
                  {roles.map(r => {
                    const mark = !r.locked && changed(r.id, i.id);
                    return (
                      <td
                        key={r.id}
                        className={cn(
                          "relative text-center transition-colors",
                          mark
                            ? "bg-primary/8 after:bg-primary after:absolute after:top-1.5 after:right-1.5 after:size-1.5 after:rounded-full"
                            : "group-hover:bg-muted",
                        )}
                      >
                        <Checkbox
                          aria-label={`${i.label}, ${r.name}${mark ? ", not saved" : ""}`}
                          disabled={r.locked}
                          checked={!!r.locked || has(r.id, i.id)}
                          onChange={e => set(r.id, [i], e.target.checked)}
                          className="align-middle"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <SaveBar count={count} onDiscard={() => setEdits({})} onSave={save} />
    </Panel>
  );
}
