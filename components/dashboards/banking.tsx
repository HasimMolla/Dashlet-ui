"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  AirplaneIcon,
  ArrowDownIcon,
  BuildingApartmentTwoIcon,
  CreditCardIcon,
  CurrencySignDollarIcon,
  GiftIcon,
  HeartIcon,
  HomeSimpleIcon,
  LightningThunderElectricOnIcon,
  PlusIcon,
  PurseBagIcon,
  RefreshIcon,
  SendPlaneHorizontalIcon,
  ShieldIcon,
  ShoppingCartIcon,
  TrainIcon,
  WalletIcon,
  WaterDropletIcon,
} from "@pikaicons/core-free";
import { TODAY } from "@/lib/demo";
import { arcPath, money, sum } from "@/lib/dashlet";
import { cn } from "@/lib/utils";
import { BankCard } from "@/components/dashlet/bank-card";
import { Button, buttonStyles } from "@/components/dashlet/button";
import { CompareCard } from "@/components/dashlet/compare-card";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Delta } from "@/components/dashlet/delta";
import { DotChart } from "@/components/dashlet/dot-chart";
import { Input } from "@/components/dashlet/input";
import { Lamp } from "@/components/dashlet/lamp";
import { Ledger } from "@/components/dashlet/ledger";
import { Modal } from "@/components/dashlet/modal";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";
import { Select } from "@/components/dashlet/select";
import { Switch } from "@/components/dashlet/switch";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* One hue, quieter for each card. `face` is the colour of the plastic. */
const cards = [
  { id: "Everyday", last4: "4821", expires: "09/29", balance: 8214.6, face: "var(--blue)" },
  {
    id: "Travel",
    last4: "7730",
    expires: "02/28",
    balance: 1940.25,
    face: "color-mix(in oklab, var(--blue) 45%, var(--muted-foreground))",
  },
  {
    id: "Joint",
    last4: "1156",
    expires: "11/30",
    balance: 14705.57,
    face: "color-mix(in oklab, var(--blue) 12%, var(--muted-foreground))",
  },
] as const;
type CardId = (typeof cards)[number]["id"];

type Payment = [CardId, string, string, string, number, typeof HeartIcon];
const payments: Payment[] = [
  ["Everyday", "2026-12-24", "Koyo Robotics", "December salary", 5940, CurrencySignDollarIcon],
  ["Everyday", "2026-12-24", "City Power", "Electricity", -84.2, LightningThunderElectricOnIcon],
  ["Everyday", "2026-12-24", "Fern & Fable", "Shopping", -126.5, PurseBagIcon],
  ["Everyday", "2026-12-23", "Metro card", "Travel", -20, TrainIcon],
  ["Everyday", "2026-12-23", "Lisbon in May", "Moved to savings", -150, AirplaneIcon],
  ["Everyday", "2026-12-22", "Sunrise Pharmacy", "Health", -17.35, HeartIcon],
  ["Travel", "2026-12-24", "Casa Azul guesthouse", "Deposit for May", -180, HomeSimpleIcon],
  ["Travel", "2026-12-22", "Two seats to Lisbon", "8 May, 09:40", -412.6, AirplaneIcon],
  ["Travel", "2026-12-22", "Airport train", "Travel", -14.5, TrainIcon],
  ["Travel", "2026-12-20", "From Everyday", "Monthly top-up", 600, WalletIcon],
  ["Travel", "2026-12-20", "Travel insurance", "One year, two people", -96, ShieldIcon],
  ["Joint", "2026-12-24", "Elm Street Market", "Food", -96.15, ShoppingCartIcon],
  ["Joint", "2026-12-24", "Theo Lind", "His half of December", 900, CurrencySignDollarIcon],
  ["Joint", "2026-12-23", "Harbour Water", "Water and waste", -41, WaterDropletIcon],
  ["Joint", "2026-12-21", "Oak table, last half", "Home", -310, HomeSimpleIcon],
  ["Joint", "2026-12-21", "Birthday present", "Maya's party", -38.6, GiftIcon],
];

const spending = [
  { label: "Home", value: 1480 },
  { label: "Food", value: 965 },
  { label: "Shopping", value: 640 },
  { label: "Travel", value: 520 },
  { label: "Health", value: 330 },
  { label: "Other", value: 280, color: "var(--input)" },
];

const goals = [
  { label: "Lisbon in May", saved: 1860, target: 2400, icon: AirplaneIcon },
  { label: "Rainy days", saved: 5250, target: 9000, icon: ShieldIcon },
  { label: "New sofa", saved: 310, target: 1250, icon: HomeSimpleIcon },
];

const bills = [
  { day: "28", month: "Dec", label: "Phone plan", amount: 28 },
  { day: "1", month: "Jan", label: "Rent, Mr. Iyer", amount: 1480 },
  { day: "3", month: "Jan", label: "Car insurance", amount: 212, note: "up $18" },
  { day: "5", month: "Jan", label: "Swimming club", amount: 39 },
];

/** What the round buttons do. `sign` says which way the money goes, 0 is only a request. */
const people = ["Theo Lind", "Maya Osei", "Raj Patel", "Lucia Vega"];
const actions = [
  { name: "Send", icon: SendPlaneHorizontalIcon, field: "To", options: people, sign: -1 },
  { name: "Request", icon: ArrowDownIcon, field: "From", options: people, sign: 0 },
  { name: "Top up", icon: PlusIcon, field: "From", options: ["Tidewater Bank"], sign: 1 },
  { name: "Exchange", icon: RefreshIcon, field: "Into", options: ["Euros", "Yen"], sign: -1 },
];

/** Where a card stands in the wallet: in front, then behind it. A stack on phones, a fan with more room. */
const places = [
  "z-20 translate-y-22 @2xl:translate-y-0",
  "z-10 translate-y-11 scale-95 hover:translate-y-9 @2xl:translate-x-[47%] @2xl:translate-y-9 @2xl:scale-100 @2xl:rotate-6 @2xl:hover:translate-y-6",
  "scale-90 hover:-translate-y-2 @2xl:-translate-x-[47%] @2xl:translate-y-9 @2xl:scale-100 @2xl:-rotate-6 @2xl:hover:translate-y-6",
];

function Goal({ label, saved, target, icon }: (typeof goals)[number]) {
  return (
    <li className="flex flex-col items-center text-center">
      <span className="relative mb-2.5 grid size-19 place-items-center">
        <svg
          viewBox="0 0 76 76"
          className="absolute inset-0 fill-none stroke-[6]"
          strokeLinecap="round"
          aria-hidden
        >
          <circle cx={38} cy={38} r={34} className="stroke-foreground/8" />
          <path d={arcPath(38, 38, 34, 0, (saved / target) * 360)} className="stroke-chart-1" />
        </svg>
        <PikaIcon icon={icon} className="text-primary-text size-6" />
      </span>
      <span className="text-[13px] font-medium">{label}</span>
      <span className="font-figure mt-0.5 text-[13px]">{money(saved)}</span>
      <span className="text-muted-foreground font-figure text-xs">of {money(target)}</span>
    </li>
  );
}

export default function Banking({ style, ...props }: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Asha Rao",
    email: "asha@post.example",
    company: "Kosh",
  });
  const [front, setFront] = React.useState(0);
  const [frozen, setFrozen] = React.useState<CardId[]>([]);
  const [made, setMade] = React.useState<Payment[]>([]);
  const [action, setAction] = React.useState(actions[0]);
  const [asking, setAsking] = React.useState(false);

  const card = cards[front];
  const balances = cards.map(c => {
    const moved = made.filter(m => m[0] === c.id && m[3] !== "Request").map(m => m[4]);
    return Number((c.balance + sum(moved)).toFixed(2));
  });
  const due = sum(bills.map(b => b.amount));
  const spare = balances[0] - due;
  const total = sum(balances).toFixed(2).split(".");
  const entries = [...made, ...payments]
    .filter(p => p[0] === card.id)
    .map(([, date, label, note, amount, icon], i, all) => ({
      id: String(all.length - i),
      date,
      label,
      note,
      amount,
      icon: <PikaIcon icon={icon} />,
      pending: note === "Request",
    }));

  return (
    <DashboardShell
      data-color="blue"
      data-font="onest"
      data-cards="tint"
      style={{ "--radius": "18px", ...style } as React.CSSProperties}
      layout="top"
      navClassName="[&>div]:mx-auto [&>div]:max-w-[66.25rem]"
      brand={
        <>
          <PikaIcon icon={BuildingApartmentTwoIcon} className="text-primary-text size-5" /> Kosh
        </>
      }
      nav={pages.nav({}, [
        {
          items: [
            { label: "Home", icon: <PikaIcon icon={HomeSimpleIcon} />, active: true },
            { label: "Payments", icon: <PikaIcon icon={RefreshIcon} /> },
            { label: "Cards", icon: <PikaIcon icon={CreditCardIcon} /> },
            { label: "Savings", icon: <PikaIcon icon={WalletIcon} /> },
          ],
        },
      ])}
      {...pages.frame}
      {...props}
    >
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-col items-center pt-4 text-center @4xl:pt-8">
          <h2 className="text-muted-foreground text-[15px]">Good evening, Asha</h2>
          <p className="font-display mt-1 text-[clamp(3rem,13.5cqw,6rem)] leading-[1.1] font-medium tracking-[-0.045em] tabular-nums">
            <span className="sr-only">You have </span>${Number(total[0]).toLocaleString("en-US")}
            <span className="text-muted-foreground">.{total[1]}</span>
          </p>
          <p className="text-muted-foreground mt-1 flex items-center gap-2 text-[13px]">
            <Delta value={5.9} /> since 25 November, on all three cards
          </p>
          <ul className="mt-7 flex gap-5 @2xl:gap-8">
            {actions.map((a, i) => (
              <li key={a.name}>
                <button
                  type="button"
                  className="flex w-16 flex-col items-center gap-2 text-[13px] font-medium"
                  onClick={() => {
                    setAction(a);
                    setAsking(true);
                  }}
                >
                  <span
                    className={buttonStyles({
                      variant: i ? "soft" : "primary",
                      className: "size-14 rounded-full [&_svg]:size-5",
                    })}
                  >
                    <PikaIcon icon={a.icon} />
                  </span>
                  {a.name}
                </button>
              </li>
            ))}
          </ul>
        </header>

        <div className="mt-10 grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="isolate flex min-w-0 flex-col">
            <div className="relative h-70 @2xl:h-48">
              {cards.map((c, i) => (
                <div
                  key={c.id}
                  className={cn(
                    "absolute inset-x-0 mx-auto max-w-80 origin-top transition-[translate,rotate,scale] duration-500 ease-out motion-reduce:transition-none @2xl:origin-center",
                    places[(i - front + cards.length) % cards.length],
                  )}
                >
                  <BankCard
                    label={c.id}
                    holder="Asha Rao"
                    last4={c.last4}
                    expires={c.expires}
                    balance={money(balances[i], 2)}
                    style={{ "--face": c.face } as React.CSSProperties}
                    frozen={frozen.includes(c.id)}
                  />
                  <button
                    type="button"
                    aria-label={`Show ${c.id}`}
                    aria-pressed={i === front}
                    onClick={() => setFront(i)}
                    className="absolute inset-0 rounded-xl"
                  />
                </div>
              ))}
            </div>
            <Panel
              look="line"
              title="Payments"
              action={
                <Segmented
                  label="Card"
                  options={cards.map(c => c.id)}
                  value={card.id}
                  onChange={id => setFront(cards.findIndex(c => c.id === id))}
                />
              }
              flush
              className="z-30 flex-1 shadow-[0_-12px_24px_-14px_rgb(0_0_0/0.4)]"
              footer={
                <Switch
                  label={`Freeze the card ending in ${card.last4}`}
                  checked={frozen.includes(card.id)}
                  onChange={e =>
                    setFrozen(
                      e.target.checked ? [...frozen, card.id] : frozen.filter(id => id !== card.id),
                    )
                  }
                  className="w-full justify-between py-2 text-xs [&>span]:order-last"
                />
              }
            >
              <Ledger entries={entries} balance={balances[front]} />
            </Panel>
          </div>

          <aside className="grid gap-4 @2xl:grid-cols-2 @4xl:flex @4xl:flex-col">
            <CompareCard
              label="Money in December"
              className="@2xl:col-span-2"
              format={money}
              sides={[
                { label: "Came in", value: 6840, note: "Salary and Theo's half" },
                { label: "Went out", value: sum(spending.map(s => s.value)), note: "46 payments" },
              ]}
            />
            <Panel title="Where it went" hint="1 dot is 1%">
              <DotChart
                label="December spending"
                data={spending}
                format={money}
                across={20}
                className="[&_ul]:grid [&_ul]:grid-cols-2 [&_ul]:gap-x-6 [&>div]:flex-col [&>div]:items-stretch [&>div>div]:max-w-none"
              />
            </Panel>
            <Panel title="Put aside" hint={money(sum(goals.map(g => g.saved)))} className="flex-1">
              <ul className="grid grid-cols-3 gap-2 pt-1">
                {goals.map(g => (
                  <Goal key={g.label} {...g} />
                ))}
              </ul>
            </Panel>
          </aside>

          <Panel
            look="dotted"
            title="Coming up"
            hint={`${money(due)} by 5 January`}
            action={
              <Lamp status={spare < 0 ? "warn" : "good"} className="pr-1 text-xs">
                {spare < 0 ? `${money(-spare)} short` : "Covered"}
              </Lamp>
            }
            className="@4xl:col-span-2"
          >
            <ol className="grid gap-x-6 gap-y-4 @xl:grid-cols-2 @4xl:grid-cols-4">
              {bills.map(b => (
                <li key={b.label} className="flex items-center gap-3">
                  <span className="bg-soft grid size-12 shrink-0 place-content-center rounded-md text-center leading-none">
                    <b className="font-figure text-base font-medium">{b.day}</b>
                    <span className="text-muted-foreground mt-0.5 text-[11px]">{b.month}</span>
                  </span>
                  <span className="min-w-0 text-[13px]">
                    <span className="block font-medium">{b.label}</span>
                    <span className="text-muted-foreground font-figure block text-xs">
                      {money(b.amount)}
                      {b.note && `, ${b.note}`}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>

      <Modal
        open={asking}
        onClose={() => setAsking(false)}
        size="sm"
        title={`${action.name} money`}
        description={`With ${card.id}, ${money(balances[front], 2)} left`}
      >
        <form
          key={action.name}
          className="space-y-4"
          onSubmit={e => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const amount = Number(form.get("amount")) * (action.sign || 1);
            const who = String(form.get("who"));
            setMade([[card.id, TODAY, who, action.name, amount, action.icon], ...made]);
            setAsking(false);
          }}
        >
          <Select label={action.field} name="who" options={action.options} className="w-full" />
          <Input
            label="Amount"
            name="amount"
            type="number"
            min={1}
            max={action.sign < 0 ? balances[front] : undefined}
            step="0.01"
            defaultValue={25}
            before="$"
            required
          />
          <Button type="submit" className="w-full">
            {action.name}
          </Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
