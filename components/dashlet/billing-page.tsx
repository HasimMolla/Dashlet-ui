"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  BuildingApartmentTwoIcon,
  CreditCardIcon,
  ThreeDotsMenuHorizontalIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { money, number } from "@/lib/dashlet";
import { Alert } from "@/components/dashlet/alert";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { Input } from "@/components/dashlet/input";
import { InvoiceTable, type Invoice } from "@/components/dashlet/invoice-table";
import { Menu } from "@/components/dashlet/menu";
import { Modal } from "@/components/dashlet/modal";
import { NumberField } from "@/components/dashlet/number-field";
import { Panel } from "@/components/dashlet/panel";
import { PlanCard } from "@/components/dashlet/plan-card";
import { SettingsRow } from "@/components/dashlet/settings-list";

export interface SeatPlan {
  id: string;
  name: string;
  /** Price of one seat a month. */
  seat: number;
  /** What is in it that the cheaper plans do not have. */
  about: string;
  /** What the plan holds, by the label of the usage. */
  room: Record<string, number>;
}

export interface PaymentMethod {
  id: string;
  kind: "card" | "bank";
  /** "Card ending 4417". */
  label: string;
  /** "Expires 08/28". */
  note: string;
}

export interface BillingPageProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Every plan on offer, cheapest first. */
  plans?: SeatPlan[];
  /** Id of the plan in use. */
  plan?: string;
  /** Seats paid for. */
  seats?: number;
  /** Seats taken by people. Nobody can go below this. */
  seatsUsed?: number;
  /** What is used up so far. The limits come from the plan. */
  usage?: { label: string; used: number; unit?: string }[];
  /** Day of the next payment. */
  renews?: string;
  /** The one that is charged comes first. */
  methods?: PaymentMethod[];
  /** Where invoices are sent. */
  email?: string;
  /** Name printed on the sample invoices. */
  company?: string;
  invoices?: Invoice[];
  format?: (v: number) => string;
  /** Called after the new monthly sum was shown and confirmed. */
  onChangePlan?: (plan: string, seats: number) => void;
  /** Called with true to cancel, and with false to keep the plan after all. */
  onCancel?: (cancel: boolean) => void;
  /** Called with the id of the method to charge from now on. */
  onMethod?: (id: string) => void;
  onRemoveMethod?: (id: string) => void;
  /** Adds a button that opens the page of your payment provider. */
  onAddMethod?: () => void;
  onEmail?: (email: string) => void;
}

const offers: SeatPlan[] = [
  {
    id: "team",
    name: "Team",
    seat: 18,
    about: "for everyday work",
    room: { Storage: 500, "API calls": 500_000 },
  },
  {
    id: "business",
    name: "Business",
    seat: 32,
    about: "with single sign-on",
    room: { Storage: 2000, "API calls": 2_000_000 },
  },
  {
    id: "group",
    name: "Group",
    seat: 45,
    about: "for several companies",
    room: { Storage: 10_000, "API calls": 10_000_000 },
  },
];
const usedNow = [
  { label: "Storage", used: 318, unit: "GB" },
  { label: "API calls", used: 412_600 },
];
const ways: PaymentMethod[] = [
  { id: "m1", kind: "card", label: "Card ending 4417", note: "Expires 08/28" },
  { id: "m2", kind: "bank", label: "Direct debit ending 093", note: "Set up on 2 March" },
];
/** Sample invoices. A small text file stands in for the PDF. */
const past = (company: string, seat: number, seats: number): Invoice[] =>
  (
    [
      ["December", 12, seats],
      ["November", 11, seats],
      ["October", 10, seats - 2],
      ["September", 9, seats - 2],
      ["August", 8, seats - 4],
    ] as const
  ).map(([month, n, paid]) => {
    const amount = seat * paid;
    const id = `INV-2026-${String(n).padStart(2, "0")}`;
    const text = `Invoice ${id}\n${company}\n${month} 2026\n$${amount}.00\nThis is a sample.\n`;
    return {
      id,
      period: `${month} 2026`,
      amount,
      state: "paid",
      note: `14 ${month}`,
      file: `${id}.txt`,
      href: `data:text/plain,${encodeURIComponent(text)}`,
    };
  });

/** What a company pays for: plan and seats, how much is used, how it pays, and every invoice. A change shows the new monthly sum first. */
export function BillingPage({
  plans = offers,
  plan = "team",
  seats = 20,
  seatsUsed = 17,
  usage = usedNow,
  renews = "14 January 2027",
  methods = ways,
  email = "accounts@linden.example",
  company = "Linden Works",
  invoices = past(company, plans.find(p => p.id === plan)!.seat, seats),
  format = v => money(v, 2),
  onChangePlan,
  onCancel,
  onMethod,
  onRemoveMethod,
  onAddMethod,
  onEmail,
  className,
  ...props
}: BillingPageProps) {
  const [now, setNow] = React.useState({ plan, seats });
  const [wish, setWish] = React.useState(now);
  const [asking, setAsking] = React.useState(false);
  const [ends, setEnds] = React.useState(false);
  const [pay, setPay] = React.useState(methods);
  const [mail, setMail] = React.useState({ saved: email, typed: email });

  const planOf = (id: string) => plans.find(p => p.id === id)!;
  const sumOf = (x: typeof now) => planOf(x.plan).seat * x.seats;
  const [current, next] = [planOf(now.plan), planOf(wish.plan)];
  const more = sumOf(wish) - sumOf(now);
  const tight = usage.filter(u => u.used > next.room[u.label]);
  const review = (part: Partial<typeof now>) => {
    setWish({ ...now, ...part });
    setAsking(true);
  };
  const drop = () => {
    setAsking(false);
    setWish(now);
  };

  return (
    <div className={cn("@container min-w-0 text-[13px]", className)} {...props}>
      <div className="grid items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="grid min-w-0 gap-4">
          <PlanCard
            plans={plans.map(p => ({
              id: p.id,
              name: p.name,
              price: p.seat * now.seats,
              about: `${now.seats} seats at ${format(p.seat)}, ${p.about}`,
            }))}
            plan={now.plan}
            renews={renews}
            ends={ends}
            limits={[
              { label: "Seats", used: seatsUsed, limit: now.seats },
              ...usage.map(u => ({ ...u, limit: current.room[u.label] })),
            ]}
            format={format}
            onPlan={id => review({ plan: id })}
            onCancel={cancel => {
              setEnds(cancel);
              onCancel?.(cancel);
            }}
          />
          <InvoiceTable invoices={invoices} format={format} />
        </div>

        <div className="grid min-w-0 gap-4 @xl:grid-cols-2 @4xl:grid-cols-1">
          <Panel title="Seats" hint={`${seatsUsed} of ${now.seats} taken`}>
            <form
              onSubmit={e => {
                e.preventDefault();
                setAsking(true);
              }}
            >
              <NumberField
                aria-label="Number of seats"
                value={wish.seats}
                min={seatsUsed}
                max={999}
                onChange={seats => setWish({ ...now, seats })}
                unit="seats"
              />
              <p className="text-muted-foreground mt-3 flex justify-between gap-3" role="status">
                {wish.seats === now.seats ? "You pay" : "You would pay"}
                <span className="text-foreground font-figure font-medium">
                  {format(current.seat * wish.seats)} a month
                </span>
              </p>
              <Button
                type="submit"
                size="sm"
                variant="secondary"
                className="mt-3 w-full"
                disabled={wish.seats === now.seats}
              >
                Review the change
              </Button>
            </form>
          </Panel>

          <Panel
            flush
            title="Payment"
            action={
              onAddMethod && (
                <Button size="sm" variant="ghost" onClick={onAddMethod}>
                  Add
                </Button>
              )
            }
          >
            <ul className="divide-y border-t">
              {pay.map((m, i) => (
                <SettingsRow
                  key={m.id}
                  icon={
                    <PikaIcon
                      icon={m.kind === "card" ? CreditCardIcon : BuildingApartmentTwoIcon}
                    />
                  }
                  label={m.label}
                  note={m.note}
                  action={
                    i ? (
                      <Menu
                        align="end"
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`More for ${m.label}`}
                        button={<PikaIcon icon={ThreeDotsMenuHorizontalIcon} />}
                        items={[
                          {
                            label: "Pay with this one",
                            onSelect: () => {
                              setPay([m, ...pay.filter(x => x !== m)]);
                              onMethod?.(m.id);
                            },
                          },
                          {
                            label: "Remove",
                            danger: true,
                            onSelect: () => {
                              setPay(pay.filter(x => x !== m));
                              onRemoveMethod?.(m.id);
                            },
                          },
                        ]}
                      />
                    ) : (
                      <Badge tone="accent">In use</Badge>
                    )
                  }
                />
              ))}
            </ul>
            <form
              className="border-t p-4"
              onSubmit={e => {
                e.preventDefault();
                setMail({ ...mail, saved: mail.typed });
                onEmail?.(mail.typed);
              }}
            >
              <Input
                type="email"
                required
                label="Send invoices to"
                value={mail.typed}
                onChange={e => setMail({ ...mail, typed: e.target.value })}
              />
              {mail.typed !== mail.saved && (
                <Button type="submit" size="sm" className="mt-2">
                  Save address
                </Button>
              )}
            </form>
          </Panel>
        </div>
      </div>

      <Modal
        size="sm"
        open={asking}
        onClose={drop}
        title={wish.plan === now.plan ? "Change the seats?" : `Switch to ${next.name}?`}
        footer={
          <>
            <Button variant="ghost" onClick={drop}>
              Leave it as it is
            </Button>
            <Button
              disabled={tight.length > 0}
              onClick={() => {
                setNow(wish);
                setEnds(false);
                setAsking(false);
                onChangePlan?.(wish.plan, wish.seats);
              }}
            >
              Confirm {format(sumOf(wish))}
            </Button>
          </>
        }
      >
        <dl className="space-y-2.5">
          {[
            { label: "Now", x: now, plan: current },
            { label: "New", x: wish, plan: next },
          ].map(r => (
            <div key={r.label} className="flex items-baseline justify-between gap-4">
              <dt>
                {r.label}
                <span className="text-muted-foreground block text-xs">
                  {r.plan.name}, {r.x.seats} seats at {format(r.plan.seat)}
                </span>
              </dt>
              <dd className="font-figure">{format(sumOf(r.x))}</dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-4 border-t pt-3 font-medium">
            <dt>{more < 0 ? "Less" : "More"} each month</dt>
            <dd className="font-display text-xl tracking-tight tabular-nums">
              {format(Math.abs(more))}
            </dd>
          </div>
        </dl>
        {tight.length ? (
          <Alert status="warn" title={`${next.name} is too small`} className="mt-4">
            {tight
              .map(
                u =>
                  `${u.label}: you use ${number(u.used)}${u.unit ? ` ${u.unit}` : ""}, the plan holds ${number(next.room[u.label])}.`,
              )
              .join(" ")}
          </Alert>
        ) : (
          <p className="text-muted-foreground mt-4 text-xs text-pretty">
            The change starts now. The new price applies from your next payment on {renews}.
          </p>
        )}
      </Modal>
    </div>
  );
}
