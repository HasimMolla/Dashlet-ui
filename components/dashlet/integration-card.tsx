"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";
import { Button } from "@/components/dashlet/button";
import { Lamp } from "@/components/dashlet/lamp";
import { Select } from "@/components/dashlet/select";
import { Switch } from "@/components/dashlet/switch";

export interface IntegrationCardProps extends React.ComponentProps<"section"> {
  name: string;
  /** What kind of service it is, such as "Accounting". */
  kind: string;
  /** Two letters in place of a logo. Taken from the name if you leave it out. */
  monogram?: string;
  /** What moves, and which way: "Sends invoices and refunds". */
  syncs: string;
  status: Status;
  /** What the status means here, such as "Up to date". */
  statusText: string;
  /** When it last ran and what came through. */
  lastSync: string;
  /** Pulse the lamp while it is running. */
  live?: boolean;
  on: boolean;
  onSwitch: (on: boolean) => void;
  /** A way out when the connection needs someone, such as "Sign in again". */
  fix?: { label: string; onClick: () => void };
  /** One or two choices, shown while it is on. */
  settings?: { label: string; value: string; options: string[] }[];
  onSetting?: (label: string, value: string) => void;
}

/** One connected service: what it moves, whether it works, and the settings people change most. */
export function IntegrationCard({
  name,
  kind,
  monogram = name.slice(0, 2),
  syncs,
  status,
  statusText,
  lastSync,
  live,
  on,
  onSwitch,
  fix,
  settings = [],
  onSetting,
  className,
  ...props
}: IntegrationCardProps) {
  const id = React.useId();
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "bg-tray ring-foreground/6 flex min-w-0 flex-col rounded-xl p-1.5 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      <div className="bg-card shadow-raised flex flex-1 flex-col rounded-lg p-3.5">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="bg-muted ring-foreground/8 grid size-9 shrink-0 place-items-center rounded-md font-medium ring-1 ring-inset"
          >
            {monogram}
          </span>
          <div className="min-w-0 flex-1">
            <h3 id={id} className="truncate font-medium">
              {name}
            </h3>
            <p className="text-muted-foreground truncate text-xs">{kind}</p>
          </div>
          <Switch aria-label={name} checked={on} onChange={e => onSwitch(e.target.checked)} />
        </div>
        <p className="mt-3 mb-4 text-pretty">{syncs}</p>
        <div className="mt-auto flex min-h-7 items-center gap-3 border-t pt-3">
          <div className="min-w-0 flex-1 text-xs" aria-live="polite">
            <Lamp status={on ? status : "idle"} live={live && on} className="text-xs font-medium">
              {on ? statusText : "Off"}
            </Lamp>
            <p className="text-muted-foreground mt-0.5 truncate pl-4.5">{lastSync}</p>
          </div>
          {on && fix && (
            <Button size="sm" variant="secondary" onClick={fix.onClick}>
              {fix.label}
            </Button>
          )}
        </div>
      </div>
      {settings.length > 0 && (
        <div className="flex gap-1.5 pt-1.5">
          {settings.map(s => (
            <Select
              key={s.label}
              inline
              size="sm"
              label={`${s.label} for ${name}`}
              options={s.options}
              value={s.value}
              disabled={!on}
              onChange={e => onSetting?.(s.label, e.target.value)}
              className="flex-1 *:last:w-full"
            />
          ))}
        </div>
      )}
    </section>
  );
}
