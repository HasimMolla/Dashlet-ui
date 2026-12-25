"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/dashlet/button";
import { Input } from "@/components/dashlet/input";
import { Select } from "@/components/dashlet/select";
import { Switch } from "@/components/dashlet/switch";

export interface Setting {
  id: string;
  label: string;
  /** One line on what it changes. */
  help?: string;
  /** Choices, for a select. Without them a true or false value is a switch and text is a field. */
  options?: string[];
  /** What a field accepts. The browser checks it before saving. */
  type?: "text" | "number" | "email";
  /** A unit inside the field, such as "%". */
  unit?: string;
}

export interface SettingsListProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  groups: { label: string; items: Setting[] }[];
  /** What is saved now, by setting id. */
  value: Record<string, string | boolean>;
  /** Called with every value, changed or not. */
  onSave: (value: Record<string, string | boolean>) => void;
}

export interface SaveBarProps extends React.ComponentProps<"div"> {
  /** How many things differ from what is saved. At zero the bar folds away. */
  count: number;
  onDiscard: () => void;
  /** Leave it out inside a form, where the button submits. */
  onSave?: () => void;
}

/** A bar at the lower edge that appears as soon as something has changed. */
export function SaveBar({ count, onDiscard, onSave, className, ...props }: SaveBarProps) {
  return (
    <div
      inert={!count}
      className={cn(
        "sticky bottom-0 z-20 grid transition-[grid-template-rows,opacity] duration-200 motion-reduce:transition-none",
        count ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
      )}
      {...props}
    >
      <div className="min-h-0 overflow-hidden">
        <div
          className={cn(
            "flex min-h-12 items-center gap-1.5 border-t py-2 pr-2.5 pl-4 text-[13px]",
            className,
          )}
        >
          <span role="status" className="mr-auto truncate">
            {count > 0 && `${count} unsaved ${count === 1 ? "change" : "changes"}`}
          </span>
          <Button size="sm" variant="ghost" onClick={onDiscard}>
            Discard
          </Button>
          <Button size="sm" type={onSave ? "button" : "submit"} onClick={onSave}>
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Settings in groups, one line each, with the control at the right. Nothing changes until it is saved. */
export function SettingsList({ groups, value, onSave, className, ...props }: SettingsListProps) {
  const id = React.useId();
  const [edits, setEdits] = React.useState<SettingsListProps["value"]>({});
  const now = { ...value, ...edits };
  const changed = Object.keys(edits).filter(k => edits[k] !== value[k]);
  const set = (key: string, v: string | boolean) => setEdits({ ...edits, [key]: v });
  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        onSave(now);
      }}
      className={cn(
        "bg-tray ring-foreground/6 @container rounded-xl p-1.5 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      {groups.map((g, i) => (
        <fieldset key={g.label} className={cn("min-w-0", i > 0 && "mt-2.5")}>
          <legend className="px-3.5 pt-1.5 pb-2 font-medium">{g.label}</legend>
          <div className="bg-card shadow-raised divide-y rounded-lg px-3.5">
            {g.items.map(s => {
              const v = now[s.id];
              const field = {
                id: `${id}${s.id}`,
                "aria-describedby": s.help && `${id}${s.id}-help`,
              };
              return (
                <div
                  key={s.id}
                  className="flex min-h-15 flex-wrap items-center gap-x-6 gap-y-2.5 py-3"
                >
                  <div className={cn("min-w-0 flex-1", typeof v !== "boolean" && "basis-52")}>
                    <label htmlFor={field.id} className="font-medium">
                      {s.label}
                    </label>
                    {s.help && (
                      <p
                        id={`${field.id}-help`}
                        className="text-muted-foreground mt-0.5 text-xs text-pretty"
                      >
                        {s.help}
                      </p>
                    )}
                  </div>
                  {typeof v === "boolean" ? (
                    <Switch {...field} checked={v} onChange={e => set(s.id, e.target.checked)} />
                  ) : s.options ? (
                    <Select
                      {...field}
                      inline
                      label=""
                      options={s.options}
                      value={v}
                      onChange={e => set(s.id, e.target.value)}
                      className="w-full *:last:w-full @md:w-48"
                    />
                  ) : (
                    <Input
                      {...field}
                      required
                      type={s.type}
                      value={v}
                      after={s.unit}
                      onChange={e => set(s.id, e.target.value)}
                      className="w-full @md:w-48"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      <SaveBar
        count={changed.length}
        onDiscard={() => setEdits({})}
        className="border-0 pr-1 pb-0.5 pl-3.5"
      />
    </form>
  );
}
