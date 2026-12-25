"use client";

import * as React from "react";
import { Avatar } from "@/components/dashlet/avatar";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { Drawer } from "@/components/dashlet/drawer";
import { Panel } from "@/components/dashlet/panel";
import { money, sum } from "@/lib/dashlet";

const orders = [
  {
    id: "10482",
    customer: "Harbor Foods",
    contact: "Lena Fox",
    address: ["Maasvlakte 118, gate 4", "3199 LZ Rotterdam", "Netherlands"],
    pickup: "Today, 16:30",
    freight: 64,
    lines: [
      { name: "Cold box, 40 litres", amount: 12, price: 89 },
      { name: "Gel pack, 1 kg", amount: 60, price: 3.4 },
      { name: "Temperature logger", amount: 4, price: 58 },
    ],
    note: "The forklift at gate 4 is out until Monday. Use pallets that a hand truck can lift.",
  },
  {
    id: "10481",
    customer: "Mint Clinic",
    contact: "Kwame Mensah",
    address: ["12 Liberation Road", "GA-107 Accra", "Ghana"],
    pickup: "Today, 17:15",
    freight: 118,
    lines: [
      { name: "Vaccine carrier, 8 litres", amount: 6, price: 142 },
      { name: "Gel pack, 1 kg", amount: 24, price: 3.4 },
    ],
    note: "Keep the carriers open until the loggers are switched on.",
  },
  {
    id: "10479",
    customer: "Pinecrest Hotels",
    contact: "Ingrid Solberg",
    address: ["Strandgaten 20", "5013 Bergen", "Norway"],
    pickup: "Monday, 9:00",
    freight: 96,
    lines: [
      { name: "Cold box, 25 litres", amount: 30, price: 61 },
      { name: "Shelf divider", amount: 90, price: 2.1 },
    ],
    note: "Deliver to the kitchen entrance at the back.",
  },
];
const goods = (o: (typeof orders)[number]) => sum(o.lines.map(l => l.amount * l.price));

export default function Demo() {
  const [at, setAt] = React.useState(0);
  const [open, setOpen] = React.useState(false);
  const [packed, setPacked] = React.useState<string[]>([]);
  const order = orders[at];
  const state = (id: string) => (
    <Badge tone={packed.includes(id) ? "good" : "warn"}>
      {packed.includes(id) ? "Packed" : "To pack"}
    </Badge>
  );
  return (
    <>
      <Panel className="w-full max-w-md" title="Orders to pack" hint="By pickup time" flush>
        <ul className="divide-y border-t">
          {orders.map((o, i) => (
            <li key={o.id}>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => {
                  setAt(i);
                  setOpen(true);
                }}
                className="hover:bg-muted/60 flex w-full items-center gap-3 px-4 py-2.5 text-left text-[13px] -outline-offset-2 transition-colors"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{o.customer}</span>
                  <span className="text-muted-foreground block truncate text-xs">
                    {o.id}, {o.pickup.replace("Today", "today")}
                  </span>
                </span>
                {state(o.id)}
                <span className="font-figure w-20 text-right">
                  {money(goods(o) + o.freight, 2)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Panel>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title={`Order ${order.id}`}
        description={`${order.customer}, pickup ${order.pickup.replace("Today", "today")}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => window.print()}>
              Print labels
            </Button>
            <Button
              disabled={packed.includes(order.id)}
              onClick={() => {
                setPacked([...packed, order.id]);
                setOpen(false);
              }}
            >
              Mark as packed
            </Button>
          </>
        }
      >
        <div className="grid gap-6">
          <section>
            <h3 className="text-muted-foreground mb-2 text-xs">Deliver to</h3>
            <div className="flex gap-3">
              <Avatar name={order.contact} />
              <address className="not-italic">
                <span className="block font-medium">{order.contact}</span>
                {order.address.map(line => (
                  <span key={line} className="text-muted-foreground block">
                    {line}
                  </span>
                ))}
              </address>
            </div>
          </section>
          <section>
            <h3 className="text-muted-foreground mb-1 text-xs">Goods</h3>
            <table className="w-full">
              <caption className="sr-only">Goods in order {order.id}</caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Price</th>
                </tr>
              </thead>
              <tbody>
                {order.lines.map(l => (
                  <tr key={l.name} className="border-b">
                    <td className="h-10">{l.name}</td>
                    <td className="text-muted-foreground font-figure text-right">{l.amount}</td>
                    <td className="font-figure w-24 text-right">{money(l.amount * l.price, 2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="text-muted-foreground">
                  <td colSpan={2} className="h-9">
                    Freight
                  </td>
                  <td className="font-figure text-right">{money(order.freight, 2)}</td>
                </tr>
                <tr className="font-medium">
                  <td colSpan={2}>Total</td>
                  <td className="font-figure text-right">
                    {money(goods(order) + order.freight, 2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </section>
          <section>
            <h3 className="text-muted-foreground mb-2 text-xs">Note from {order.contact}</h3>
            <p className="bg-muted rounded-lg p-3 text-pretty">{order.note}</p>
          </section>
        </div>
      </Drawer>
    </>
  );
}
