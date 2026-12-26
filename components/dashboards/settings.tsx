"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  BuildingApartmentTwoIcon,
  ChatIcon,
  CreditCardIcon,
  File02Icon,
  FolderIcon,
  GraphBarLineIcon,
  HomeSimpleIcon,
  LinkChainHorizontalIcon,
  NotificationBellOnIcon,
  QuestionMarkCircleIcon,
  Settings01Icon,
  UserCircleIcon,
  UserIcon,
} from "@pikaicons/core-free";
import type { Status } from "@/lib/dashlet";
import { AccountPage } from "@/components/dashlet/account-page";
import { BillingPage } from "@/components/dashlet/billing-page";
import { Breadcrumbs } from "@/components/dashlet/breadcrumbs";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { IntegrationCard } from "@/components/dashlet/integration-card";
import { MemberTable, type Member } from "@/components/dashlet/member-table";
import { NotificationsPage } from "@/components/dashlet/notifications-page";
import { SettingsRow } from "@/components/dashlet/settings-list";
import { SettingsPage } from "@/components/dashlet/settings-page";
import { Switch } from "@/components/dashlet/switch";
import { useWorkspacePages, type WorkspacePage } from "@/components/dashlet/workspace-pages";

const ME = { name: "Maya Osei", email: "maya@linden.example" };
const SEATS = 12;

const tabs = [
  { id: "billing", label: "Billing", icon: CreditCardIcon },
  { id: "people", label: "People", icon: UserIcon },
  { id: "company", label: "Company", icon: BuildingApartmentTwoIcon },
  { id: "integrations", label: "Integrations", icon: LinkChainHorizontalIcon },
  { id: "notifications", label: "Notifications", icon: NotificationBellOnIcon },
  { id: "account", label: "Account", icon: UserCircleIcon },
] as const;
type Tab = (typeof tabs)[number]["id"];
/* Pages of the account menu that are a tab here. The others open as a page of their own. */
const tabOf: Partial<Record<WorkspacePage, Tab>> = {
  account: "account",
  settings: "company",
  billing: "billing",
  notifications: "notifications",
};

/* Everyone with access: name, role, last seen. */
const roles = ["Admin", "Editor", "Viewer"];
const people: Member[] = [
  ["Maya Osei", "Owner", "Now"],
  ["Bo Chen", "Admin", "20 min ago"],
  ["Lucia Vega", "Editor", "1 h ago"],
  ["Yusuf Demir", "Editor", "Today, 08:15"],
  ["Hana Sato", "Editor", "Yesterday"],
  ["Eli Stone", "Viewer", "Yesterday"],
  ["Sana Malik", "Viewer", "Monday"],
  ["Paul Mensah", "Viewer", "18 December"],
].map(([name, role, seen]) => ({
  id: name,
  name,
  email: `${name.split(" ")[0].toLowerCase()}@linden.example`,
  role,
  seen,
  status: "active",
}));

/* Connected services: what they move and how they are doing. `broken` needs a new sign-in. */
interface Service {
  name: string;
  kind: string;
  syncs: string;
  status: Status;
  statusText: string;
  lastSync: string;
  on: boolean;
  broken?: boolean;
}
const services: Service[] = [
  {
    name: "Tillbook",
    kind: "Accounting",
    syncs: "Sends invoices and payments to the books.",
    status: "good",
    statusText: "Up to date",
    lastSync: "6 min ago, 42 records",
    on: true,
  },
  {
    name: "Postkite",
    kind: "Email",
    syncs: "Adds new contacts to the right mailing list.",
    status: "critical",
    statusText: "Signed out",
    lastSync: "Stopped on 23 December",
    on: true,
    broken: true,
  },
  {
    name: "Rotaplan",
    kind: "Calendar",
    syncs: "Shows holidays and shifts beside the project plan.",
    status: "good",
    statusText: "Up to date",
    lastSync: "Today, 06:00",
    on: true,
  },
  {
    name: "Shelfmark",
    kind: "Files",
    syncs: "Finds documents in the shared folders of the team.",
    status: "good",
    statusText: "Ready",
    lastSync: "Never used",
    on: false,
  },
];

export default function Settings(props: DashboardProps) {
  const [tab, setTab] = React.useState<Tab>("billing");
  const [me, setMe] = React.useState<{ name: string; email: string; src?: string }>(ME);
  const [members, setMembers] = React.useState(people);
  const [linked, setLinked] = React.useState(services);
  const [seats, setSeats] = React.useState(SEATS);
  const [rules, setRules] = React.useState({ join: false, second: true });

  const pages = useWorkspacePages({
    ...ME,
    company: "Linden Works",
    menu: { ...me, detail: me.email, onOpen: id => open(id) },
  });
  const open = (id: WorkspacePage) => {
    const at = tabOf[id];
    if (!at) return pages.open(id);
    pages.close();
    setTab(at);
  };
  const edit = (ids: string[], part: Partial<Member>) =>
    setMembers(members.map(m => (ids.includes(m.id) ? { ...m, ...part } : m)));
  const link = (name: string, part: Partial<Service>) =>
    setLinked(linked.map(s => (s.name === name ? { ...s, ...part } : s)));

  const content: Record<Tab, React.ReactNode> = {
    billing: (
      <BillingPage
        seats={SEATS}
        seatsUsed={members.length}
        onChangePlan={(_, seats) => setSeats(seats)}
        usage={[
          { label: "Storage", used: 164, unit: "GB" },
          { label: "API calls", used: 238_500 },
        ]}
      />
    ),
    people: (
      <div className="space-y-4">
        <MemberTable
          label="People"
          members={members}
          roles={roles}
          onRole={(ids, role) => edit(ids, { role })}
          onStatus={(ids, status) => edit(ids, { status })}
          onRemove={ids => setMembers(members.filter(m => !ids.includes(m.id)))}
          onInvite={(emails, role) =>
            setMembers([
              ...members.filter(m => !emails.includes(m.email) || m.status !== "invited"),
              ...emails
                .filter(email => !members.some(m => m.email === email && m.status !== "invited"))
                .map(email => ({
                  id: email,
                  email,
                  role,
                  status: "invited" as const,
                  seen: "Sent just now",
                })),
            ])
          }
          footer={`${members.length} of ${seats} seats taken${members.length > seats ? ". Add seats under Billing." : ""}`}
        />
        <ul className="bg-card shadow-raised divide-y rounded-lg">
          <SettingsRow
            label="Join without an invitation"
            note="Anyone with an address at linden.example can sign up as a Viewer."
            action={
              <Switch
                aria-label="Join without an invitation"
                checked={rules.join}
                onChange={e => setRules({ ...rules, join: e.target.checked })}
              />
            }
          />
          <SettingsRow
            label="Two-step sign-in for everyone"
            note="People set it up the next time they sign in."
            action={
              <Switch
                aria-label="Two-step sign-in for everyone"
                checked={rules.second}
                onChange={e => setRules({ ...rules, second: e.target.checked })}
              />
            }
          />
        </ul>
      </div>
    ),
    company: <SettingsPage />,
    integrations: (
      <div className="@container">
        <div className="grid gap-4 @xl:grid-cols-2">
          {linked.map(({ broken, ...s }) => (
            <IntegrationCard
              key={s.name}
              {...s}
              onSwitch={on => link(s.name, { on })}
              fix={
                broken
                  ? {
                      label: "Sign in again",
                      onClick: () =>
                        link(s.name, {
                          broken: false,
                          status: "good",
                          statusText: "Up to date",
                          lastSync: "Just now, 9 contacts",
                        }),
                    }
                  : undefined
              }
            />
          ))}
        </div>
      </div>
    ),
    notifications: <NotificationsPage />,
    account: <AccountPage person={ME} onSave={setMe} />,
  };

  return (
    <DashboardShell
      data-color="blue"
      data-font="onest"
      data-cards="line"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 place-items-center rounded-sm text-[13px] font-semibold">
            L
          </span>
          Linden Works
        </>
      }
      nav={pages.nav({ Support: "support", "AI chat": "chat" }, [
        {
          items: [
            { label: "Home", icon: <PikaIcon icon={HomeSimpleIcon} /> },
            { label: "Projects", icon: <PikaIcon icon={FolderIcon} />, badge: 3 },
            { label: "Documents", icon: <PikaIcon icon={File02Icon} /> },
            { label: "Reports", icon: <PikaIcon icon={GraphBarLineIcon} /> },
            { label: "AI chat", icon: <PikaIcon icon={ChatIcon} /> },
          ],
        },
        {
          label: "Workspace",
          items: [
            { label: "Support", icon: <PikaIcon icon={QuestionMarkCircleIcon} /> },
            { label: "Settings", icon: <PikaIcon icon={Settings01Icon} />, active: true },
          ],
        },
      ])}
      {...pages.frame}
      bar={
        <Breadcrumbs
          items={[
            { label: "Linden Works" },
            { label: "Settings", onSelect: () => setTab("billing") },
            { label: tabs.find(t => t.id === tab)!.label },
          ]}
        />
      }
      title="Settings"
      description="Everything about your workspace and your own account."
      tabs={tabs.map(t => ({
        label: t.label,
        icon: <PikaIcon icon={t.icon} />,
        active: t.id === tab,
        onClick: () => setTab(t.id),
      }))}
      {...props}
    >
      {tabs.map(t => (
        // Hidden, not removed: nothing typed is lost when someone looks at another tab.
        <div key={t.id} hidden={t.id !== tab} className="max-w-5xl pt-2">
          {content[t.id]}
        </div>
      ))}
    </DashboardShell>
  );
}
