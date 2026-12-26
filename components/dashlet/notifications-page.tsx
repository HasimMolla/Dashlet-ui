"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/dashlet/button";
import { Checkbox } from "@/components/dashlet/checkbox";
import { Input } from "@/components/dashlet/input";
import { Select } from "@/components/dashlet/select";
import { SettingsRow } from "@/components/dashlet/settings-list";
import { Switch } from "@/components/dashlet/switch";

export interface NotificationGroup {
  label: string;
  items: {
    id: string;
    label: string;
    /** One line on when it is sent. */
    help: string;
    /** Id of a channel that cannot be turned off, for messages people must get. */
    always?: string;
  }[];
}

export interface QuietHours {
  on: boolean;
  /** Times such as "19:00". */
  from: string;
  to: string;
  days: string;
}

export interface NotificationsPageProps extends Omit<
  React.ComponentProps<"div">,
  "children" | "onChange"
> {
  groups?: NotificationGroup[];
  /** Ways to reach someone, one column each. */
  channels?: { id: string; label: string }[];
  /** The channels that are on at first, by notification id. */
  value?: Record<string, string[]>;
  /** What "Reset to defaults" goes back to. */
  defaults?: Record<string, string[]>;
  quiet?: QuietHours;
  /** Called after every change. There is nothing to save. */
  onChange?: (value: Record<string, string[]>) => void;
  onQuiet?: (quiet: QuietHours) => void;
}

const ways = [
  { id: "email", label: "Email" },
  { id: "push", label: "Push" },
  { id: "chat", label: "Team chat" },
];
const topics: NotificationGroup[] = [
  {
    label: "Workspace",
    items: [
      { id: "mention", label: "Mentions", help: "Someone writes your name in a comment." },
      { id: "join", label: "New people", help: "An invitation was accepted." },
      { id: "digest", label: "Monday summary", help: "Last week in ten lines, at 08:00." },
    ],
  },
  {
    label: "Projects",
    items: [
      { id: "task", label: "Tasks for you", help: "You were given a task, or its date moved." },
      { id: "due", label: "Due tomorrow", help: "A reminder the afternoon before." },
      { id: "done", label: "Finished work", help: "A task you follow was closed." },
    ],
  },
  {
    label: "Billing",
    items: [
      { id: "invoice", label: "New invoice", help: "Once a month, with the file attached." },
      { id: "failed", label: "Failed payment", help: "A card was declined.", always: "email" },
      { id: "limit", label: "Close to a limit", help: "Seats or storage reach 90 percent." },
    ],
  },
  {
    label: "Security",
    items: [
      {
        id: "device",
        label: "New sign-in",
        help: "Your account is used on an unknown device.",
        always: "email",
      },
      { id: "key", label: "API keys", help: "A key was created or withdrawn." },
    ],
  },
];
const usual: Record<string, string[]> = {
  mention: ["email", "push", "chat"],
  join: ["email"],
  digest: ["email"],
  task: ["push", "chat"],
  due: ["push"],
  done: [],
  invoice: ["email"],
  failed: ["email", "push"],
  limit: ["email"],
  device: ["email", "push"],
  key: ["email"],
};

/** Which messages someone gets and on which way, as a table to tick, with hours of rest. */
export function NotificationsPage({
  groups = topics,
  channels = ways,
  defaults = usual,
  value = defaults,
  quiet = { on: true, from: "19:00", to: "07:30", days: "Every day" },
  onChange,
  onQuiet,
  className,
  ...props
}: NotificationsPageProps) {
  const [now, setNow] = React.useState(value);
  const [rest, setRest] = React.useState(quiet);
  const id = React.useId();

  const items = groups.flatMap(g => g.items);
  const isOn = (map: typeof now, item: (typeof items)[number], channel: string) =>
    item.always === channel || !!map[item.id]?.includes(channel);
  const reached = items.filter(i => channels.some(c => isOn(now, i, c.id))).length;
  const usualNow = items.every(i =>
    channels.every(c => isOn(now, i, c.id) === isOn(defaults, i, c.id)),
  );

  const change = (next: typeof now) => {
    setNow(next);
    onChange?.(next);
  };
  const put = (map: typeof now, item: string, channel: string, on: boolean) => {
    const others = (map[item] ?? []).filter(c => c !== channel);
    return { ...map, [item]: on ? [...others, channel] : others };
  };
  const pause = (part: Partial<QuietHours>) => {
    setRest({ ...rest, ...part });
    onQuiet?.({ ...rest, ...part });
  };

  return (
    <div className={cn("@container max-w-3xl min-w-0 text-[13px]", className)} {...props}>
      <div className="flex min-h-9 flex-wrap items-center gap-x-4 gap-y-1 pb-2">
        <p role="status" className="text-muted-foreground mr-auto">
          <span className="text-foreground font-figure font-medium">
            {reached} of {items.length}
          </span>{" "}
          notifications turned on
        </p>
        <Button size="sm" variant="ghost" disabled={usualNow} onClick={() => change(defaults)}>
          Reset to defaults
        </Button>
      </div>

      <table className="w-full text-left">
        <caption className="sr-only">Notifications and how you get them</caption>
        <thead>
          <tr className="border-b">
            <th scope="col" className="pb-3 align-bottom font-medium">
              Send me
            </th>
            {channels.map(c => {
              const free = items.filter(i => i.always !== c.id);
              const on = free.filter(i => isOn(now, i, c.id)).length;
              const all = on === free.length;
              return (
                <th key={c.id} scope="col" className="w-15 pb-3 align-bottom @xl:w-24">
                  <Checkbox
                    label={c.label}
                    title={`All by ${c.label.toLowerCase()}`}
                    checked={all}
                    indeterminate={on > 0 && !all}
                    onChange={() =>
                      change(free.reduce((map, i) => put(map, i.id, c.id, !all), now))
                    }
                    className="flex flex-col justify-end gap-2 text-center text-xs font-medium [&>span]:order-last"
                  />
                </th>
              );
            })}
          </tr>
        </thead>
        {groups.map(g => (
          <tbody key={g.label}>
            <tr>
              <th
                scope="rowgroup"
                colSpan={channels.length + 1}
                className="text-muted-foreground pt-6 pb-1 text-xs font-medium"
              >
                {g.label}
              </th>
            </tr>
            {g.items.map(i => (
              <tr key={i.id} className="hover:bg-muted/60 border-b transition-colors">
                <th scope="row" className="py-3 pr-3 font-normal">
                  <span className="block font-medium">{i.label}</span>
                  <span
                    id={`${id}${i.id}`}
                    className="text-muted-foreground mt-0.5 block text-xs text-pretty"
                  >
                    {i.help}
                    {i.always &&
                      ` ${channels.find(c => c.id === i.always)?.label} is always on for this one.`}
                  </span>
                </th>
                {channels.map(c => (
                  <td key={c.id} className="p-0">
                    <Checkbox
                      aria-label={`${i.label} by ${c.label.toLowerCase()}`}
                      aria-describedby={`${id}${i.id}`}
                      checked={isOn(now, i, c.id)}
                      disabled={i.always === c.id}
                      onChange={e => change(put(now, i.id, c.id, e.target.checked))}
                      className="flex min-h-11 justify-center"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>

      <ul className="bg-card shadow-raised mt-7 rounded-lg">
        <SettingsRow
          label="Quiet hours"
          note={
            rest.on
              ? `Only email arrives from ${rest.from} to ${rest.to}. The rest waits until then.`
              : "Messages arrive at any time."
          }
          action={
            <Switch
              aria-label="Quiet hours"
              checked={rest.on}
              onChange={e => pause({ on: e.target.checked })}
            />
          }
        >
          {rest.on && (
            <div className="grid max-w-md grid-cols-2 gap-3 pt-3 pb-1 @md:grid-cols-3">
              <Input
                type="time"
                label="From"
                required
                value={rest.from}
                onChange={e => e.target.value && pause({ from: e.target.value })}
              />
              <Input
                type="time"
                label="To"
                required
                value={rest.to}
                onChange={e => e.target.value && pause({ to: e.target.value })}
              />
              <Select
                label="On"
                options={["Every day", "Working days", "Weekends"]}
                value={rest.days}
                onChange={e => pause({ days: e.target.value })}
                className="@max-md:col-span-2"
              />
            </div>
          )}
        </SettingsRow>
      </ul>
    </div>
  );
}
