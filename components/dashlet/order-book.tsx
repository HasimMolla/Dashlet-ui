import { cn } from "@/lib/utils";
import { number } from "@/lib/dashlet";

type Level = readonly [price: number, size: number];

export interface OrderBookProps extends React.ComponentProps<"div"> {
  /** Buyers and sellers, best price first. */
  bids: Level[];
  asks: Level[];
  /** Decimals in the price. */
  digits?: number;
}

/** Live buy and sell interest. The bars show depth: everything up to that price. */
export function OrderBook({ bids, asks, digits = 2, className, ...props }: OrderBookProps) {
  const run = (side: Level[]) =>
    side.map((_, i) => side.slice(0, i + 1).reduce((a, l) => a + l[1], 0));
  const depth = { bid: run(bids), ask: run(asks) };
  const most = Math.max(...depth.bid, ...depth.ask);
  const gap = asks[0][0] - bids[0][0];
  const row = (side: "bid" | "ask", l: Level, i: number) => (
    <tr key={l[0]} className="relative">
      <td
        className={cn(
          "relative py-[3px] pl-3.5 text-left font-bold",
          side === "bid" ? "text-good-text" : "text-critical-text",
        )}
      >
        {number(l[0], digits)}
      </td>
      <td className="relative text-right">{number(l[1])}</td>
      <td className="text-muted-foreground relative pr-3.5 text-right">
        {number(depth[side][i])}
        <span
          aria-hidden
          className={cn(
            "absolute inset-y-px right-0 -z-10 rounded-l-xs",
            side === "bid" ? "bg-good/18" : "bg-critical/16",
          )}
          style={{ width: `calc(${(depth[side][i] / most) * 100}cqw)` }}
        />
      </td>
    </tr>
  );
  return (
    <div
      className={cn("font-figure @container isolate overflow-hidden text-[11px]", className)}
      {...props}
    >
      <table className="w-full table-fixed">
        <caption className="sr-only">Order book</caption>
        <thead>
          <tr className="text-muted-foreground border-b font-sans text-xs">
            <th scope="col" className="py-2 pl-3.5 text-left font-normal">
              Price
            </th>
            <th scope="col" className="text-right font-normal">
              Size
            </th>
            <th scope="col" className="pr-3.5 text-right font-normal">
              Depth
            </th>
          </tr>
        </thead>
        <tbody>{asks.map((l, i) => row("ask", l, i)).reverse()}</tbody>
        <tbody>
          <tr className="bg-muted border-y">
            <td colSpan={3} className="px-3.5 py-1.5">
              <span className="flex items-baseline justify-between">
                <span className="text-sm font-bold">
                  {number((asks[0][0] + bids[0][0]) / 2, digits)}
                </span>
                <span className="text-muted-foreground font-sans text-xs">
                  Spread <span className="font-figure text-[11px]">{number(gap, digits)}</span>
                </span>
              </span>
            </td>
          </tr>
        </tbody>
        <tbody>{bids.map((l, i) => row("bid", l, i))}</tbody>
      </table>
    </div>
  );
}
