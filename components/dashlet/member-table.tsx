"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ChevronDownIcon,
  DeleteDustbin01Icon,
  EnvelopeIcon,
  LockCloseIcon,
  LockOpenIcon,
  MultipleCrossCancelIcon,
  PauseCircleIcon,
  SearchBigIcon,
  ThreeDotsMenuHorizontalIcon,
  UserPlusIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";
import { Avatar } from "@/components/dashlet/avatar";
import { Button } from "@/components/dashlet/button";
import { Checkbox } from "@/components/dashlet/checkbox";
import { Input } from "@/components/dashlet/input";
import { Lamp } from "@/components/dashlet/lamp";
import { Menu } from "@/components/dashlet/menu";
import { Panel, type PanelProps } from "@/components/dashlet/panel";
import { Popover } from "@/components/dashlet/popover";
import { Select } from "@/components/dashlet/select";

export interface Member {
  id: string;
  /** Leave it out for someone who has not joined yet. */
  name?: string;
  email: string;
  src?: string;
  role: string;
  status: "active" | "invited" | "suspended";
  /** When they were last here, as text: "12 min ago". */
  seen: string;
}

export interface MemberTableProps extends Omit<PanelProps, "title" | "children" | "action"> {
  label?: string;
  members: Member[];
  /** Roles to choose from, least access last. Someone with any other role, such as the owner, is locked. */
  roles: string[];
  /** Called with one person, or with everyone who is selected. */
  onRole: (ids: string[], role: string) => void;
  /** Called to suspend people and to let them back in. */
  onStatus: (ids: string[], status: "active" | "suspended") => void;
  onRemove: (ids: string[]) => void;
  /** Called for new people, and to send an open invitation again. */
  onInvite: (emails: string[], role: string) => void;
}

const states: Record<Member["status"], [Status, string]> = {
  active: ["good", "Active"],
  invited: ["idle", "Invited"],
  suspended: ["warn", "Suspended"],
};

/** The browser focuses this field when the form opens. React keeps its own autoFocus to itself. */
const focusOnOpen = (el: HTMLInputElement | null) => el?.setAttribute("autofocus", "");

/** The people in a workspace: who has access, with which role, and since when they were gone. */
export function MemberTable({
  label = "Members",
  members,
  roles,
  onRole,
  onStatus,
  onRemove,
  onInvite,
  ...props
}: MemberTableProps) {
  const [query, setQuery] = React.useState("");
  const [ids, setIds] = React.useState<string[]>([]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = members.filter(m => {
    const text = `${m.name} ${m.email} ${m.role} ${m.status}`.toLowerCase();
    return words.every(w => text.includes(w));
  });
  const free = shown.filter(m => roles.includes(m.role));
  const picked = free.filter(m => ids.includes(m.id));
  const pickedIds = picked.map(m => m.id);
  const paused = picked.every(m => m.status === "suspended");
  const all = free.length > 0 && picked.length === free.length;
  const forPicked = (act: (ids: string[]) => void) => () => {
    act(pickedIds);
    setIds([]);
  };

  const invite = (e: React.SubmitEvent<HTMLFormElement>, close: () => void) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const emails = String(form.get("emails")).split(",");
    onInvite(emails.map(m => m.trim()).filter(Boolean), String(form.get("role")));
    e.currentTarget.reset();
    close();
  };

  return (
    <Panel flush {...props}>
      <div className="@container text-[13px]">
        <div className="flex flex-wrap items-center gap-2 py-2.5 pr-2.5 pl-4">
          <h3 className="mr-auto font-medium">
            {label}
            <span className="text-muted-foreground font-figure ml-2 text-xs font-normal">
              {members.length}
            </span>
          </h3>
          <Input
            type="search"
            aria-label="Search people"
            placeholder="Search people"
            before={<PikaIcon icon={SearchBigIcon} />}
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="@max-md:order-last @max-md:w-full @md:w-52 [&_input]:h-7 [&_input]:text-xs"
          />
          <Popover
            align="end"
            variant="primary"
            panelClassName="w-72 p-3"
            button={
              <>
                <PikaIcon icon={UserPlusIcon} /> Invite
              </>
            }
          >
            {close => (
              <form onSubmit={e => invite(e, close)} className="space-y-3">
                <Input
                  ref={focusOnOpen}
                  name="emails"
                  type="email"
                  multiple
                  required
                  label="Email"
                  placeholder="name@company.example"
                  hint="Put a comma between several addresses."
                />
                <Select
                  name="role"
                  label="Role"
                  options={roles}
                  defaultValue={roles.at(-1)}
                  className="w-full"
                />
                <Button type="submit" className="w-full">
                  Send invitation
                </Button>
              </form>
            )}
          </Popover>
        </div>

        <div className="relative">
          <p role="status" className="sr-only">
            {picked.length > 0 && `${picked.length} selected`}
          </p>
          {picked.length > 0 && (
            <div className="bg-tray absolute top-px right-0 left-11 z-10 flex h-9.5 items-center gap-1.5 pr-2.5 transition-opacity duration-150 motion-reduce:transition-none starting:opacity-0">
              <span className="mr-1.5 text-xs font-medium whitespace-nowrap" aria-hidden>
                {picked.length}
                <span className="@max-md:hidden"> selected</span>
              </span>
              <Menu
                button={
                  <>
                    Role <PikaIcon icon={ChevronDownIcon} />
                  </>
                }
                items={roles.map(role => ({
                  label: role,
                  onSelect: forPicked(list => onRole(list, role)),
                }))}
              />
              <Button
                size="sm"
                variant="secondary"
                onClick={forPicked(list => onStatus(list, paused ? "active" : "suspended"))}
              >
                {paused ? "Restore" : "Suspend"}
              </Button>
              <Button size="sm" variant="secondary" onClick={forPicked(onRemove)}>
                Remove
              </Button>
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label="Clear the selection"
                onClick={() => setIds([])}
                className="ml-auto @max-md:hidden"
              >
                <PikaIcon icon={MultipleCrossCancelIcon} />
              </Button>
            </div>
          )}
          <table className="w-full text-left">
            <caption className="sr-only">{label}</caption>
            <thead>
              <tr className="bg-tray text-muted-foreground h-10 border-y text-xs *:font-medium">
                <th className="pr-3 pl-4">
                  <Checkbox
                    aria-label="Select everyone"
                    checked={all}
                    indeterminate={picked.length > 0 && !all}
                    onChange={() => setIds(all ? [] : free.map(m => m.id))}
                    className="align-middle"
                  />
                </th>
                <th scope="col">Name</th>
                <th scope="col" className="px-3">
                  Role
                </th>
                <th scope="col" className="hidden px-3 @lg:table-cell">
                  Status
                </th>
                <th scope="col" className="hidden px-3 whitespace-nowrap @xl:table-cell">
                  Last seen
                </th>
                <th className="w-10">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map(m => {
                const who = m.name ?? m.email;
                const locked = !roles.includes(m.role);
                const on = pickedIds.includes(m.id);
                const [status, word] = states[m.status];
                return (
                  <tr
                    key={m.id}
                    className={cn(
                      "h-14 border-b transition-colors last:border-0",
                      on ? "bg-primary/6" : "hover:bg-muted/60",
                    )}
                  >
                    <td className="pr-3 pl-4">
                      <Checkbox
                        aria-label={`Select ${who}`}
                        disabled={locked}
                        checked={on}
                        onChange={() => setIds(on ? ids.filter(i => i !== m.id) : [...ids, m.id])}
                        className="align-middle"
                      />
                    </td>
                    <th scope="row" className="w-full max-w-0 font-normal">
                      <span className="flex items-center gap-2.5">
                        <Avatar
                          aria-hidden
                          name={who}
                          src={m.src}
                          shape="circle"
                          className="@max-sm:hidden"
                        />
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{who}</span>
                          <span className="text-muted-foreground block truncate text-xs">
                            {m.status !== "active" && (
                              <span className="@lg:hidden">
                                {word}
                                {m.name && ", "}
                              </span>
                            )}
                            {m.name ? (
                              m.email
                            ) : (
                              <span className="@max-lg:hidden">Not joined yet</span>
                            )}
                          </span>
                        </span>
                      </span>
                    </th>
                    <td className="px-3">
                      {locked ? (
                        <span className="flex items-center gap-1.5 pl-2.5 text-xs font-medium">
                          {m.role}
                          <PikaIcon
                            icon={LockCloseIcon}
                            className="text-muted-foreground size-3.5"
                            aria-label="Cannot be changed here"
                          />
                        </span>
                      ) : (
                        <Select
                          inline
                          size="sm"
                          label={`Role of ${who}`}
                          options={roles}
                          value={m.role}
                          onChange={e => onRole([m.id], e.target.value)}
                          className="w-27 *:last:w-full"
                        />
                      )}
                    </td>
                    <td className="hidden px-3 @lg:table-cell">
                      <Lamp status={status} className="align-middle text-xs">
                        {word}
                      </Lamp>
                    </td>
                    <td className="text-muted-foreground font-figure hidden px-3 text-xs whitespace-nowrap @xl:table-cell">
                      {m.seen}
                    </td>
                    <td className="pr-2.5 text-right">
                      <Menu
                        align="end"
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`More for ${who}`}
                        button={<PikaIcon icon={ThreeDotsMenuHorizontalIcon} />}
                        items={[
                          m.status === "invited"
                            ? {
                                label: "Send invitation again",
                                icon: <PikaIcon icon={EnvelopeIcon} />,
                                onSelect: () => onInvite([m.email], m.role),
                              }
                            : {
                                label: "Write an email",
                                icon: <PikaIcon icon={EnvelopeIcon} />,
                                href: `mailto:${m.email}`,
                              },
                          ...(m.status === "invited" || locked
                            ? []
                            : m.status === "suspended"
                              ? [
                                  {
                                    label: "Restore access",
                                    icon: <PikaIcon icon={LockOpenIcon} />,
                                    onSelect: () => onStatus([m.id], "active"),
                                  },
                                ]
                              : [
                                  {
                                    label: "Suspend access",
                                    icon: <PikaIcon icon={PauseCircleIcon} />,
                                    onSelect: () => onStatus([m.id], "suspended"),
                                  },
                                ]),
                          ...(locked
                            ? []
                            : [
                                "divider" as const,
                                {
                                  label:
                                    m.status === "invited"
                                      ? "Withdraw invitation"
                                      : "Remove from workspace",
                                  icon: <PikaIcon icon={DeleteDustbin01Icon} />,
                                  danger: true,
                                  onSelect: () => onRemove([m.id]),
                                },
                              ]),
                        ]}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!shown.length && (
            <p className="text-muted-foreground px-4 py-10 text-center">
              Nobody matches “{query}”.
            </p>
          )}
        </div>
      </div>
    </Panel>
  );
}
