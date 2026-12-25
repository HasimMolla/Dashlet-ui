"use client";

import { OrderBook } from "@/components/dashlet/order-book";
import { Panel } from "@/components/dashlet/panel";

const sizes = [310, 540, 120, 860, 430, 690];
const level = (price: number, i: number): [number, number] => [price, sizes[i]];

export default function Demo() {
  return (
    <Panel className="w-full max-w-xs" title="Order book" hint="KOYO" flush>
      <OrderBook
        asks={sizes.map((_, i) => level(212.5 + i * 0.05, i))}
        bids={sizes.map((_, i) => level(212.4 - i * 0.05, (i + 2) % 6))}
      />
    </Panel>
  );
}
