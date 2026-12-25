"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CheckTickCircleIcon,
  ChevronLeftIcon,
  EnvelopeIcon,
  File02Icon,
  GraphBarLineIcon,
  HeadphonesIcon,
  SearchBigIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { money, type Status } from "@/lib/dashlet";
import { ActivityFeed } from "@/components/dashlet/activity-feed";
import { Avatar, AvatarGroup } from "@/components/dashlet/avatar";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Delta } from "@/components/dashlet/delta";
import { EmptyState } from "@/components/dashlet/empty-state";
import { Input } from "@/components/dashlet/input";
import { Iso } from "@/components/dashlet/iso";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import { PersonCard } from "@/components/dashlet/person-card";
import { ReceiptCard } from "@/components/dashlet/receipt-card";
import { Segmented } from "@/components/dashlet/segmented";
import { Steps } from "@/components/dashlet/steps";
import { Switch } from "@/components/dashlet/switch";
import { Thread, type Message } from "@/components/dashlet/thread";

const ME = "Maya Osei";
const icons = [EnvelopeIcon, UserIcon, File02Icon, GraphBarLineIcon];
/* One row per ticket: who, from where, subject, owner, minutes until a reply is due. */
const queue: [string, string, string, string | null, number | null][] = [
  ["Lena Fox", "Lyon, France", "Parcel says delivered, nothing here", ME, -20],
  ["Tomás Rivera", "Porto, Portugal", "Refund has not arrived", "Asha Rao", 7],
  ["Ingrid Solberg", "Bergen, Norway", "Lamp flickers when dimmed", ME, 12],
  ["Kwame Mensah", "Accra, Ghana", "Cannot sign in on my new phone", null, 26],
  ["Priya Nair", "Kochi, India", "Invoice with our company number", ME, 41],
  ["Hannah Weiss", "Graz, Austria", "Got the blue one, ordered green", "Ken Ito", 65],
  ["Daniel Park", "Busan, South Korea", "Deliver to my office instead", null, 95],
  ["Amira Haddad", "Tunis, Tunisia", "Is this lamp safe in a nursery?", ME, 130],
  ["Luca Moretti", "Turin, Italy", "Forty lamps for a small hotel", null, 185],
  ["Sofia Lindqvist", "Malmö, Sweden", "Gift card code does not work", ME, null],
  ["Yusuf Demir", "Izmir, Türkiye", "Glass shade arrived cracked", "Asha Rao", null],
];
/* In the same rows: what they ordered last, its price, how far it got, all their orders, their words. */
const asked: [string, number, number, number, string][] = [
  ["Reading lamp, brass", 89, 4, 11, "It is for my dad and we eat at seven tonight. Can you help?"],
  ["Wall light, white", 64, 4, 3, "You said five days. This is day nine and my bank sees nothing."],
  ["Floor lamp, oak", 149, 4, 6, "It flickers below half brightness. Is my dimmer too old?"],
  ["Desk lamp, black", 59, 2, 1, "The code goes to my old number, and I need a code to change it."],
  ["Desk lamp, brass", 118, 3, 24, "Our accountant needs the tax number on it before Monday."],
  ["Pendant, green", 112, 4, 2, "The box says green, the lamp is blue. A nice blue, though."],
  ["Table lamp, paper", 58, 1, 4, "I am away until the 29th. Could it go to my office?"],
  ["Night light, moon", 34, 1, 1, "Does it get hot after a whole night? Our son touches it."],
  ["Bedside lamp", 72, 4, 2, "We love the sample. What would forty cost with delivery?"],
  ["Gift card", 50, 4, 9, "I typed the code three times. Now it works, thank you!"],
  ["Pendant, clear", 98, 4, 5, "The box looks fine, but the shade has a long crack."],
];
const stages = ["Paid", "Packed", "Sent", "Arrived"];
const past = [
  { time: "14 Oct", title: "Change the delivery address" },
  { time: "2 Mar", title: "Discount code not accepted" },
  { time: "19 Jan", title: "Which bulb fits?" },
];

/** The courier's proof: a parcel in front of the wrong door. */
const photo = (
  <span className="grid items-center gap-x-4 @md:grid-cols-[1fr_auto]">
    The courier sent this photo. Lena&apos;s door is green, so please try number 14.
    <Iso
      role="img"
      aria-label="A parcel in front of a blue door"
      className="bg-background my-1 w-36 rounded-lg"
      boxes={[
        { at: [0, 0.6, -0.2], size: [6, 2, 0.2], color: "var(--input)" },
        { at: [0, 0], size: [6, 0.6, 3.2], left: <path d="M2 .6h2v2.6h-2z" fill="var(--blue)" /> },
        { at: [3.2, 1.2], size: [1.3, 1, 0.8], color: "var(--orange)" },
      ]}
    />
  </span>
);
const story: Message[] = [
  { from: "Lena Fox", time: "Thu 16:20", text: "It says delivered, but my lamp is not here." },
  { from: ME, time: "Thu 16:34", text: "Sorry, Lena! Did a neighbour take it in?", mine: true },
  { from: "Lena Fox", time: "Thu 17:05", text: "I asked on both sides. Nobody has it." },
  { from: "Theo Lind", time: "09:10", text: photo, mine: true, internal: true },
];
const start = queue.map(([who, place, subject, owner, due], i) => {
  const [item, price, stage, orders, text] = asked[i];
  const talk = [...(i ? [] : story), { from: who, time: `09:${50 - i * 3}`, text }];
  const [id, done] = [8812 - i * 3, due === null];
  return { id, who, place, subject, owner, due, done, item, price, stage, orders, talk };
});
type Ticket = (typeof start)[number];

const groups: { label: string; lamp: Status; has: (t: Ticket) => boolean }[] = [
  { label: "Late", lamp: "critical", has: t => t.due !== null && t.due < 0 },
  { label: "Due in the next hour", lamp: "warn", has: t => t.due !== null && t.due < 60 },
  { label: "Later today", lamp: "idle", has: t => t.due !== null },
  { label: "Answered", lamp: "good", has: t => !t.done },
  { label: "Done today", lamp: "good", has: () => true },
];
const groupOf = (t: Ticket) => groups.find(g => g.has(t))!;
const filters = {
  waiting: (t: Ticket) => t.due !== null,
  mine: (t: Ticket) => !t.done && t.owner === ME,
  done: (t: Ticket) => t.done,
};
const clock = (min: number) => {
  if (min < 0) return `${-min} min late`;
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`;
};
/* What hides the conversation where there is no room for all three panes. */
const hides = { list: "@max-3xl:hidden", talk: "", customer: "@max-6xl:hidden" };
/* The strip on top and the panes below it stand on the same columns. */
const columns =
  "@3xl:grid-cols-[18.5rem_minmax(0,1fr)] @6xl:grid-cols-[21rem_minmax(0,1fr)_19.5rem]";

const Figure = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <dt className="text-muted-foreground text-xs">{label}</dt>
    <dd className="font-figure flex gap-2 text-[15px] leading-5 font-medium">{children}</dd>
  </div>
);

function Row({ ticket, open, onOpen }: { ticket: Ticket; open: boolean; onOpen: () => void }) {
  const { who, subject, due, talk } = ticket;
  const late = due !== null && due < 0;
  return (
    <button
      type="button"
      aria-current={open || undefined}
      onClick={onOpen}
      className="hover:bg-muted aria-[current]:bg-soft aria-[current]:before:bg-primary relative flex w-full gap-3 border-b px-4 py-3 text-left text-[13px] -outline-offset-2 transition-colors before:absolute before:inset-y-0 before:left-0 before:w-0.5"
    >
      <Avatar name={who} shape="circle" />
      <span className="grid min-w-0 flex-1 *:truncate">
        <span className="flex items-baseline justify-between gap-3">
          <b className="truncate font-medium">{who}</b>
          <span className={cn("text-xs", late ? "text-critical-text" : "text-muted-foreground")}>
            {due !== null && clock(due)}
          </span>
        </span>
        <span>{subject}</span>
        <span className="text-muted-foreground text-xs">{talk[talk.length - 1].text}</span>
      </span>
    </button>
  );
}

function Reply({ to, onSend }: { to: Ticket; onSend: (text: string, note: boolean) => void }) {
  const [text, setText] = React.useState("");
  const [note, setNote] = React.useState(false);
  const name = to.who.split(" ")[0];
  const item = to.item.split(",")[0].toLowerCase();
  const ready = {
    "Send a new one": `Hi ${name}, a new ${item} leaves our shop today and costs you nothing.`,
    Refund: `Hi ${name}, ${money(to.price, 2)} is on its way to your card. It takes up to three days.`,
    "Ask for a photo": `Hi ${name}, could you send me a photo of the ${item}? That helps me a lot.`,
  };
  const send = () => {
    if (!text.trim()) return;
    onSend(text.trim(), note);
    setText("");
  };
  return (
    <div
      className={cn(
        "has-[textarea:focus-visible]:outline-ring mx-4 mb-4 rounded-lg border has-[textarea:focus-visible]:outline-2 @5xl:mx-6 @5xl:mb-6",
        note ? "border-warn bg-warn/10 border-dashed" : "border-input bg-card",
      )}
    >
      <textarea
        aria-label={note ? "Note for the team" : `Reply to ${to.who}`}
        placeholder={note ? "Only your team will see this" : `Write to ${name}`}
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={e => e.key === "Enter" && (e.metaKey || e.ctrlKey) && send()}
        className="placeholder:text-muted-foreground block field-sizing-content max-h-48 min-h-16 w-full resize-none bg-transparent px-3.5 pt-3 text-[13px] leading-relaxed outline-none"
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 p-2.5 pl-3.5">
        <Switch label="Note for the team" checked={note} onChange={() => setNote(!note)} />
        <div className="order-last flex flex-wrap gap-1.5 @5xl:order-none @5xl:ml-auto">
          {Object.entries(ready).map(([label, words]) => (
            <Button key={label} size="sm" variant="soft" onClick={() => setText(words)}>
              {label}
            </Button>
          ))}
        </div>
        <Button size="sm" className="ml-auto @5xl:ml-0" disabled={!text.trim()} onClick={send}>
          {note ? "Add note" : "Send reply"}
        </Button>
      </div>
    </div>
  );
}

export default function Support(props: DashboardProps) {
  const [tickets, setTickets] = React.useState(start);
  const [filter, setFilter] = React.useState<keyof typeof filters>("waiting");
  const [query, setQuery] = React.useState("");
  const [id, setId] = React.useState(start[0].id);
  const [pane, setPane] = React.useState<keyof typeof hides>("list");

  const open = tickets.find(t => t.id === id)!;
  const free = tickets.find(t => t.due !== null && !t.owner);
  const count = (f: keyof typeof filters) => tickets.filter(filters[f]).length;
  const shown = tickets.filter(
    t => filters[filter](t) && `${t.who} ${t.subject}`.toLowerCase().includes(query.toLowerCase()),
  );
  const change = (which: number, patch: Partial<Ticket>) =>
    setTickets(list => list.map(t => (t.id === which ? { ...t, ...patch } : t)));
  const choose = (which: number, patch: Partial<Ticket> = {}) => {
    change(which, patch);
    setId(which);
    setPane("talk");
  };
  const say = (text: string, internal: boolean) => {
    const talk = [...open.talk, { from: ME, time: "Now", text, mine: true, internal }];
    change(id, internal ? { talk } : { talk, due: null, owner: ME });
  };
  const go = (to: typeof pane, label: React.ReactNode, className: string) => (
    <Button size="sm" variant="secondary" className={className} onClick={() => setPane(to)}>
      {label}
    </Button>
  );

  return (
    <DashboardShell
      data-color="violet"
      data-font="funnel"
      data-cards="bare"
      layout="rail"
      mainClassName="flex flex-col p-0 @3xl:h-dvh @5xl:p-0"
      brand={
        <>
          <PikaIcon icon={HeadphonesIcon} className="text-primary-text size-5" />
          <span>Hearth</span>
        </>
      }
      nav={[
        {
          items: ["Inbox", "Customers", "Help pages", "Reports"].map((label, i) => ({
            label,
            icon: <PikaIcon icon={icons[i]} />,
            active: !i,
            badge: i ? 0 : count("waiting"),
          })),
        },
      ]}
      account={<Avatar name={ME} size="sm" status="good" />}
      {...props}
    >
      <header className={cn("grid border-b", columns, pane !== "list" && "@max-3xl:hidden")}>
        <div className="flex h-15 items-center justify-between px-4 @3xl:border-r">
          <h2 className="text-lg font-medium tracking-tight">Inbox</h2>
          <Button size="sm" disabled={!free} onClick={() => choose(free!.id, { owner: ME })}>
            Take next ticket
          </Button>
        </div>
        <dl className="flex items-center gap-x-6 px-4 pb-3 @3xl:pb-0 @5xl:gap-x-10 @5xl:px-6">
          <Figure label="Waiting">{count("waiting")}</Figure>
          <Figure label="First reply">
            14 min <Delta value={-18} good="down" digits={0} />
          </Figure>
          <Figure label="Happy customers">
            93% <Delta value={1.2} suffix=" pts" />
          </Figure>
        </dl>
        <div className="text-muted-foreground hidden items-center justify-between border-l px-5 text-xs @6xl:flex">
          On shift <AvatarGroup names={[ME, "Theo Lind", "Asha Rao", "Ken Ito"]} />
        </div>
      </header>

      <div className={cn("grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] *:min-h-0", columns)}>
        <section
          aria-label="Tickets"
          className={cn("flex flex-col @3xl:border-r", pane !== "list" && "@max-3xl:hidden")}
        >
          <Input
            type="search"
            aria-label="Search tickets"
            placeholder="Search tickets"
            before={<PikaIcon icon={SearchBigIcon} />}
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="border-b [&_input]:h-11 [&_input]:rounded-none [&_input]:border-0 [&_input]:bg-transparent [&_input]:pl-11 [&_input]:-outline-offset-2 [&_span]:w-11"
          />
          <Segmented
            label="Show"
            className="m-2 flex shrink-0 capitalize"
            value={filter}
            onChange={setFilter}
            options={(["waiting", "mine", "done"] as const).map(value => ({
              value,
              label: `${value} ${count(value)}`,
            }))}
          />
          <div className="min-h-0 flex-1 overflow-y-auto border-t">
            {groups
              .map(g => ({ ...g, rows: shown.filter(t => groupOf(t).label === g.label) }))
              .filter(g => g.rows.length)
              .map(g => (
                <section key={g.label} aria-label={g.label}>
                  <h3 className="bg-muted text-muted-foreground sticky top-0 z-10 flex h-8 items-center border-b px-4">
                    <Lamp status={g.lamp} className="gap-2 text-xs">
                      {g.label}
                    </Lamp>
                  </h3>
                  {g.rows.map(t => (
                    <Row key={t.id} ticket={t} open={t.id === id} onOpen={() => choose(t.id)} />
                  ))}
                </section>
              ))}
            {!shown.length && <EmptyState mood="lost" title="No ticket matches" />}
          </div>
        </section>

        <section aria-label="Conversation" className={cn("flex flex-col", hides[pane])}>
          <header className="flex items-start gap-3 border-b px-4 py-3.5 @5xl:px-6">
            {go("list", <PikaIcon icon={ChevronLeftIcon} aria-label="Tickets" />, "@3xl:hidden")}
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg leading-snug font-medium tracking-tight text-balance">
                {open.subject}
              </h3>
              <p className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-3 text-xs">
                <Lamp status={groupOf(open).lamp} className="text-foreground text-xs">
                  {open.due === null ? groupOf(open).label : clock(open.due)}
                </Lamp>
                <span>T-{open.id}</span>
                <span>{open.owner ?? "Nobody yet"}</span>
              </p>
            </div>
            {go("customer", "Customer", "@6xl:hidden")}
            <Button
              size="sm"
              variant="secondary"
              onClick={() => change(id, { done: !open.done, due: open.done ? 60 : null })}
            >
              <PikaIcon icon={CheckTickCircleIcon} />
              <span className="@max-6xl:sr-only">{open.done ? "Open again" : "Mark as done"}</span>
            </Button>
          </header>
          <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto px-4 py-6 @5xl:px-6">
            <Thread className="mb-auto" label={`Messages with ${open.who}`} messages={open.talk} />
          </div>
          <Reply key={id} to={open} onSend={say} />
        </section>

        <aside
          aria-label="Customer"
          className={cn(
            "space-y-5 overflow-y-auto p-5 @6xl:border-l",
            pane !== "customer" && "@max-6xl:hidden",
          )}
        >
          {go("talk", "Back to the conversation", "@6xl:hidden")}
          <PersonCard
            name={open.who}
            role={open.place}
            className="shadow-none"
            bodyClassName="p-0"
            facts={[
              { label: "Orders", value: open.orders },
              { label: "Spent", value: money(open.orders * 76 + open.price - 70) },
              { label: "Since", value: 2026 - Math.min(6, Math.ceil(open.orders / 2)) },
            ]}
          />
          <ReceiptCard
            title="Last order"
            meta={`No. ${48000 + open.id}`}
            items={[{ label: open.item, amount: open.price }]}
            extras={[{ label: "Delivery", amount: 6 }]}
          >
            <Steps current={open.stage} steps={stages.map(label => ({ label }))} />
          </ReceiptCard>
          <Panel title="Earlier tickets" hint={open.orders < 2 && "None"}>
            <ActivityFeed items={past.slice(0, open.orders - 1)} />
          </Panel>
        </aside>
      </div>
    </DashboardShell>
  );
}
