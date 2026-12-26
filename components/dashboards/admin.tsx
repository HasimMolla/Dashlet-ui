"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ClipboardCheckIcon,
  CreditCardIcon,
  FileIcon,
  FolderIcon,
  LinkChainHorizontalIcon,
  LockCloseIcon,
  Settings01Icon,
  ShieldCheckIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { number, sum, type Status } from "@/lib/dashlet";
import { ActivityFeed } from "@/components/dashlet/activity-feed";
import { BarList } from "@/components/dashlet/bar-list";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DataTable } from "@/components/dashlet/data-table";
import { Drawer } from "@/components/dashlet/drawer";
import { KeyList, type ApiKey } from "@/components/dashlet/key-list";
import { Lamp } from "@/components/dashlet/lamp";
import { MemberTable, type Member } from "@/components/dashlet/member-table";
import { PageBar } from "@/components/dashlet/page-bar";
import { Panel } from "@/components/dashlet/panel";
import { PermissionTable } from "@/components/dashlet/permission-table";
import { PlanCard } from "@/components/dashlet/plan-card";
import { Select } from "@/components/dashlet/select";
import { Switch } from "@/components/dashlet/switch";
import { Tabs } from "@/components/dashlet/tabs";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

const ME = "Theo Lind";
const roles = ["Admin", "Manager", "Inspector", "Viewer"];
/* Everyone with access: name, role, last seen, and whether the account is suspended. */
const people = (
  [
    ["Nora Quinn", "Owner", "1 h ago"],
    [ME, "Admin", "Now"],
    ["Asha Rao", "Admin", "14 min ago"],
    ["Lucia Vega", "Manager", "2 min ago"],
    ["Raj Patel", "Manager", "Yesterday"],
    ["Ken Ito", "Inspector", "26 min ago"],
    ["Ines Duarte", "Inspector", "3 h ago"],
    ["Bo Chen", "Inspector", "Wednesday"],
    ["Sana Malik", "Inspector", "Yesterday"],
    ["Eli Stone", "Viewer", "18 December"],
    ["Omar Haddad", "Viewer", "3 November", true],
  ] as [string, string, string, boolean?][]
).map(([name, role, seen, off]): Member => {
  const email = `${name.split(" ")[0].toLowerCase()}@oakline.example`;
  return { id: email, name, email, role, seen, status: off ? "suspended" : "active" };
});
/* Sent, but not accepted yet. */
const invited = [
  { email: "hana.sato@oakline.example", role: "Inspector", sent: "22 December" },
  { email: "p.novak@oakline.example", role: "Manager", sent: "21 December" },
  { email: "audit@bellweather.example", role: "Viewer", sent: "9 December", expired: true },
];
/* `room` is what each plan holds: seats, calls to the API a month, storage in GB. */
const plans = [
  { id: "team", name: "Team", price: 360, about: "20 seats at $18", room: [20, 500_000, 500] },
  {
    id: "business",
    name: "Business",
    price: 640,
    about: "20 seats at $32, with single sign-on",
    room: [20, 2_000_000, 2000],
  },
  {
    id: "group",
    name: "Group",
    price: 1400,
    about: "50 seats at $28, with single sign-on",
    room: [50, 5_000_000, 5000],
  },
];
const sessions = ["8 hours", "24 hours", "7 days", "30 days"];
const noSecondStep = ["Ken Ito", "Bo Chen"];

const scopes = ["Read reports", "Write reports", "Read sites", "Manage people"];
const firstKeys: ApiKey[] = (
  [
    ["Tablet app", "8d1f", ["Read reports", "Write reports"], "12 January", "used 1 min ago"],
    ["Site planner sync", "c70b", ["Read sites"], "4 May", "used 9 min ago"],
    ["Weekly export", "55ae", ["Read reports"], "30 June", "used Monday"],
    ["Old payroll link", "e312", ["Manage people"], "2 February", "used 11 August"],
  ] as [string, string, string[], string, string][]
).map(([name, end, scopes, created, used]) => ({
  id: name,
  name,
  start: "fn_live_",
  end,
  scopes,
  created,
  used,
}));
/* Calls to the API since 1 December, by key. */
const calls = [
  { label: "Tablet app", value: 318_400 },
  { label: "Site planner sync", value: 91_700 },
  { label: "Weekly export", value: 2_500 },
  { label: "Old payroll link", value: 0 },
];

const permissions = [
  { label: "Reports", items: ["See reports", "Write reports", "Sign off reports"] },
  { label: "Sites", items: ["See sites", "Add and close sites"] },
  { label: "Workspace", items: ["Invite people", "Change roles", "Manage API keys", "Pay bills"] },
].map(g => ({ ...g, items: g.items.map(label => ({ id: label, label })) }));
const access: Record<string, string[]> = {
  Admin: permissions.flatMap(g => g.items.map(i => i.id)).filter(id => id !== "Pay bills"),
  Manager: ["See reports", "Write reports", "Sign off reports", "See sites", "Add and close sites"],
  Inspector: ["See reports", "Write reports", "See sites"],
  Viewer: ["See reports", "See sites"],
};

/* Newest first: when, who, area, what happened, what it was before, where from. */
const history = (
  [
    [
      "Today 09:38",
      "Asha Rao",
      "Keys",
      "Limited Weekly export to reading",
      "Read and write",
      "Leeds",
    ],
    ["Today 09:12", "Nora Quinn", "Billing", "Changed the billing email", "office@", "Leeds"],
    ["Today 08:50", "Ken Ito", "Sign-in", "Signed in on a new tablet", "", "York"],
    ["Yesterday 17:21", "Asha Rao", "Keys", "Revoked the key Drone photos", "", "Leeds"],
    ["Yesterday 16:04", ME, "Members", "Made Raj Patel a Manager", "Inspector", "Hull"],
    ["Yesterday 11:47", "Raj Patel", "Sign-in", "Reset the password", "", "Bradford"],
    ["23 Dec 15:30", "Lucia Vega", "Roles", "Let Managers close sites", "Admins only", "Leeds"],
    ["22 Dec 10:16", ME, "Members", "Invited hana.sato@oakline.example", "", "Hull"],
    ["21 Dec 14:02", "Asha Rao", "Members", "Invited p.novak@oakline.example", "", "Leeds"],
    ["18 Dec 13:55", "Eli Stone", "Sign-in", "Three wrong passwords, then signed in", "", "Paris"],
    ["14 Dec 00:00", "Nora Quinn", "Billing", "Paid $360.00 for December", "", "Automatic"],
    ["9 Dec 09:20", ME, "Members", "Invited audit@bellweather.example", "", "Hull"],
    ["3 Nov 16:40", "Nora Quinn", "Members", "Suspended Omar Haddad", "Active", "Leeds"],
  ] as string[][]
).map(([time, who, area, what, before, place], i) => {
  return { id: String(100 - i), order: 100 - i, time, who, area, what, before, place };
});
type Entry = (typeof history)[number];

/* One line of the security card: a lamp for its state, a control at the end. */
const Rule = (p: { ok: Status; label: string; note: string; children: React.ReactNode }) => (
  <li className="flex items-center gap-3 py-3 first:pt-1 last:pb-0">
    <Lamp status={p.ok} />
    <div className="min-w-0 flex-1">
      <div className="font-medium">{p.label}</div>
      <div className="text-muted-foreground text-xs text-pretty">{p.note}</div>
    </div>
    {p.children}
  </li>
);

export default function Admin(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: ME,
    email: "theo@oakline.example",
    company: "Oakline Homes",
    detail: "Admin at Oakline Homes",
  });
  const [members, setMembers] = React.useState(people);
  const [invites, setInvites] = React.useState<typeof invited>(invited);
  const [log, setLog] = React.useState(history);
  const [entry, setEntry] = React.useState<Entry>();
  const [plan, setPlan] = React.useState("team");
  const [ends, setEnds] = React.useState(false);
  const [keys, setKeys] = React.useState(firstKeys);
  const [allowed, setAllowed] = React.useState(access);
  const [strict, setStrict] = React.useState(false);
  const [reminded, setReminded] = React.useState(false);
  const [sso, setSso] = React.useState(false);
  const [session, setSession] = React.useState("30 days");

  const { room } = plans.find(p => p.id === plan)!;
  const seats = members.length + invites.length;
  const calledTotal = sum(calls.map(c => c.value));
  const nameOf = (id: string) => members.find(m => m.id === id)?.name ?? id;

  /** Everything done on this screen is also written to the audit log. */
  const note = (area: string, what: string, before = "") =>
    setLog(list => {
      const order = list[0].order + 1;
      return [
        { id: String(order), order, time: "Just now", who: ME, area, what, before, place: "Hull" },
        ...list,
      ];
    });
  const change = (ids: string[], part: Partial<Member>, what: string) => {
    setMembers(members.map(m => (ids.includes(m.id) ? { ...m, ...part } : m)));
    note("Members", `${what}: ${ids.map(nameOf).join(", ")}`);
  };
  const invite = (emails: string[], role: string) => {
    const again = invites.filter(i => !emails.includes(i.email));
    setInvites([...emails.map(email => ({ email, role, sent: "just now" })), ...again]);
    note("Members", `Invited ${emails.join(", ")}`);
  };

  const membersTab = (
    <div className="grid items-start gap-(--gap) @5xl:grid-cols-[minmax(0,1fr)_21.5rem]">
      <div className="grid min-w-0 gap-(--gap)">
        <MemberTable
          label="People with access"
          members={members}
          roles={roles}
          onRole={(ids, role) => change(ids, { role }, `Changed the role to ${role}`)}
          onStatus={(ids, status) =>
            change(ids, { status }, status === "active" ? "Restored" : "Suspended")
          }
          onRemove={ids => {
            setMembers(members.filter(m => !ids.includes(m.id)));
            note("Members", `Removed ${ids.map(nameOf).join(", ")}`);
          }}
          onInvite={invite}
        />
        <Panel title="Open invitations" hint={invites.length ? "Valid for 14 days" : "None"}>
          <ul className="-my-1 divide-y text-[13px]">
            {invites.map(i => (
              <li key={i.email} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-2.5">
                <div className="min-w-0 flex-1 basis-52">
                  <div className="truncate font-medium">{i.email}</div>
                  <div className="text-muted-foreground flex items-center gap-2 text-xs">
                    {i.role}, sent {i.sent}
                    {i.expired && <Badge tone="warn">Expired</Badge>}
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {" "}
                  <Button size="sm" variant="secondary" onClick={() => invite([i.email], i.role)}>
                    Send again
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Withdraw the invitation to ${i.email}`}
                    onClick={() => {
                      setInvites(invites.filter(x => x !== i));
                      note("Members", `Withdrew the invitation to ${i.email}`);
                    }}
                  >
                    Withdraw
                  </Button>
                </div>{" "}
              </li>
            ))}
            {!invites.length && (
              <li className="text-muted-foreground py-2.5">Everyone who was invited has joined.</li>
            )}
          </ul>
        </Panel>
      </div>

      <div className="grid min-w-0 gap-(--gap) @3xl:grid-cols-2 @5xl:grid-cols-1">
        <Panel title="Security">
          <ul className="divide-y text-[13px]">
            <Rule
              ok={strict || reminded ? "good" : "warn"}
              label="Two-step sign-in for all"
              note={
                strict
                  ? `${noSecondStep.join(" and ")} set it up at their next sign-in`
                  : `${noSecondStep.join(" and ")} sign in with a password only`
              }
            >
              <Switch
                aria-label="Require two-step sign-in"
                checked={strict}
                onChange={() => {
                  setStrict(!strict);
                  note("Security", `Two-step sign-in ${strict ? "is optional" : "is required"}`);
                }}
              />
            </Rule>
            <Rule
              ok={sso ? "good" : "idle"}
              label="Single sign-on"
              note={plan === "team" ? "Part of the Business plan" : "SAML, for @oakline.example"}
            >
              <Switch
                aria-label="Single sign-on"
                checked={sso && plan !== "team"}
                disabled={plan === "team"}
                onChange={() => {
                  setSso(!sso);
                  note("Security", `Turned single sign-on ${sso ? "off" : "on"}`);
                }}
              />
            </Rule>
            <Rule
              ok={session === "30 days" ? "warn" : "good"}
              label="Sign out after"
              note={session === "30 days" ? "Long for shared tablets" : "Fits shared tablets"}
            >
              <Select
                inline
                size="sm"
                label=""
                aria-label="Sign out after"
                options={sessions}
                value={session}
                onChange={e => {
                  setSession(e.target.value);
                  note("Security", `Sign out after ${e.target.value}`, session);
                }}
              />
            </Rule>
          </ul>
          {!strict && (
            <Button
              size="sm"
              variant="secondary"
              className="mt-3 w-full"
              disabled={reminded}
              onClick={() => {
                setReminded(true);
                note("Security", `Reminded ${noSecondStep.join(" and ")} of two-step sign-in`);
              }}
            >
              {reminded ? "Reminder sent" : `Remind ${noSecondStep.length} people`}
            </Button>
          )}
        </Panel>
        <PlanCard
          plans={plans}
          plan={plan}
          renews="14 January 2027"
          ends={ends}
          limits={[
            { label: "Seats", used: seats, limit: room[0] },
            { label: "API calls", used: calledTotal, limit: room[1] },
            { label: "Storage", used: 318, limit: room[2], unit: "GB" },
          ]}
          onPlan={id => {
            setPlan(id);
            setEnds(false);
            if (id === "team") setSso(false);
            note("Billing", `Switched to the ${plans.find(p => p.id === id)!.name} plan`);
          }}
          onCancel={cancel => {
            setEnds(cancel);
            note("Billing", cancel ? "Cancelled the plan" : "Kept the plan");
          }}
        />
        <Panel title="Latest changes" className="@3xl:col-span-2 @5xl:col-span-1">
          <ActivityFeed
            items={log.slice(0, 4).map(e => ({ time: e.time, title: e.what, note: e.who }))}
          />
        </Panel>
      </div>
    </div>
  );

  const keysTab = (
    <div className="grid items-start gap-(--gap) @5xl:grid-cols-[minmax(0,1fr)_21.5rem]">
      <KeyList
        keys={keys}
        scopes={scopes}
        onCreate={(name, scopes) => {
          const end = `n${keys.length}w${log.length}`;
          const id = `${name} ${end}`;
          const made = { id, name, start: "fn_live_", end, scopes };
          setKeys([{ ...made, created: "today", used: "never used" }, ...keys]);
          note("Keys", `Created the key ${name}`);
          return `fn_live_t4kz9q2mvx0rp7${end}`;
        }}
        onRevoke={id => {
          note("Keys", `Revoked the key ${keys.find(k => k.id === id)!.name}`);
          setKeys(keys.filter(k => k.id !== id));
        }}
      />
      <Panel
        title="Calls by key"
        hint="Since 1 December"
        footer={`${number(calledTotal)} of ${number(room[1])} calls in this plan`}
      >
        <BarList items={calls} format={v => (v ? number(v) : "Not used")} />
      </Panel>
    </div>
  );

  return (
    <DashboardShell
      data-color="ink"
      data-font="geist"
      data-cards="line"
      mark="soft"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 place-items-center rounded-sm">
            <PikaIcon icon={ClipboardCheckIcon} size={14} aria-hidden />
          </span>
          Fieldnote
        </>
      }
      nav={pages.nav({ General: "settings", Plan: "billing", Invoices: "billing" }, [
        {
          label: "Workspace",
          items: [
            { label: "General", icon: <PikaIcon icon={Settings01Icon} /> },
            { label: "People and access", icon: <PikaIcon icon={UserIcon} />, active: true },
            { label: "Sites", icon: <PikaIcon icon={FolderIcon} />, badge: 2 },
            { label: "Integrations", icon: <PikaIcon icon={LinkChainHorizontalIcon} /> },
          ],
        },
        {
          label: "Security",
          items: [
            { label: "Sign-in rules", icon: <PikaIcon icon={LockCloseIcon} /> },
            { label: "Data and privacy", icon: <PikaIcon icon={ShieldCheckIcon} /> },
          ],
        },
        {
          label: "Billing",
          items: [
            { label: "Plan", icon: <PikaIcon icon={CreditCardIcon} /> },
            { label: "Invoices", icon: <PikaIcon icon={FileIcon} />, badge: 1 },
          ],
        },
      ])}
      bar={
        <PageBar
          path={[
            { label: "Oakline Homes" },
            { label: "Workspace" },
            { label: "People and access" },
          ]}
        />
      }
      {...pages.frame}
      title="People and access"
      description={`${members.length} people and ${invites.length} open invitations at Oakline Homes`}
      {...props}
    >
      <Tabs
        label="People and access"
        tabs={[
          { id: "members", label: "Members", count: members.length, content: membersTab },
          {
            id: "roles",
            label: "Roles",
            content: (
              <PermissionTable
                label="What each role may do"
                value={allowed}
                groups={permissions}
                roles={["Owner", ...roles].map(name => {
                  const n = members.filter(m => m.role === name).length;
                  const note = `${n} ${n === 1 ? "person" : "people"}`;
                  return { id: name, name, note, locked: name === "Owner" };
                })}
                onSave={value => {
                  const changed = roles.filter(r => value[r].join() !== allowed[r].join());
                  setAllowed(value);
                  note("Roles", `Changed what the role ${changed.join(", ")} may do`);
                }}
              />
            ),
          },
          { id: "keys", label: "Keys", count: keys.length, content: keysTab },
          {
            id: "log",
            label: "Audit log",
            content: (
              <Panel flush>
                <DataTable
                  label="Audit log"
                  rows={log}
                  search="Search the log"
                  exportName="audit-log"
                  onRowClick={setEntry}
                  columns={[
                    { key: "what", label: "What happened" },
                    { key: "who", label: "Person", filter: true },
                    { key: "area", label: "Area", filter: true, hideBelow: "sm" },
                    { key: "place", label: "From", hideBelow: "md" },
                    { key: "order", label: "When", align: "right", format: (_, r) => r.time },
                  ]}
                />
              </Panel>
            ),
          },
        ]}
      />
      <Drawer
        size="sm"
        open={!!entry}
        onClose={() => setEntry(undefined)}
        title={entry?.what}
        description={entry && `${entry.who}, ${entry.time}`}
      >
        <dl className="divide-y text-[13px]">
          {[
            ["Area", entry?.area],
            ["Role", members.find(m => m.name === entry?.who)?.role],
            ["Before", entry?.before || "Nothing was replaced"],
            ["Signed in from", entry?.place],
            ["Entry", entry && `FN-${20_400 + entry.order}`],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>
      </Drawer>
    </DashboardShell>
  );
}
