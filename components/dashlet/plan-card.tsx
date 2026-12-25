"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { ChevronDownIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { clamp, money, number } from "@/lib/dashlet";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { Lamp } from "@/components/dashlet/lamp";
import { Popover } from "@/components/dashlet/popover";
import { Switch } from "@/components/dashlet/switch";

export interface Plan {
  id: string;
  name: string;
  /** What the whole workspace pays each period. */
  price: number;
  /** How the price comes about, or what is in it. */
  about: string;
}

export interface PlanCardProps extends React.ComponentProps<"section"> {
  /** Every plan on offer, cheapest first. */
  plans: Plan[];
  /** Id of the plan in use. */
  plan: string;
  /** Word after the price. */
  period?: string;
  /** Day of the next payment, such as "14 January 2027". */
  renews: string;
  /** The plan was cancelled and runs until that day. */
  ends?: boolean;
  /** Seats first, then the other limits. The bar warns from 90 percent. */
  limits: { label: string; used: number; limit: number; unit?: string }[];
  addon?: { name: string; about: string; price: number; on: boolean };
  format?: (v: number) => string;
  onPlan: (id: string) => void;
  onAddon?: (on: boolean) => void;
  /** Called with true to cancel, and with false to keep the plan after all. */
  onCancel: (cancel: boolean) => void;
}

const tile = "bg-card rounded-lg p-3.5 shadow-raised";

/** What a workspace pays for and how much of it is used, with the ways to change it. */
export function PlanCard({
  plans,
  plan,
  period = "a month",
  renews,
  ends,
  limits,
  addon,
  format = v => money(v, 2),
  onPlan,
  onAddon,
  onCancel,
  className,
  ...props
}: PlanCardProps) {
  const [pick, setPick] = React.useState(plan);
  const [asking, setAsking] = React.useState(false);
  const now = plans.find(p => p.id === plan)!;
  const next = plans.find(p => p.id === pick)!;
  const total = now.price + (addon?.on ? addon.price : 0);

  return (
    <section
      className={cn(
        "bg-tray ring-foreground/6 @container rounded-xl p-1.5 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      <div className={tile}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="flex items-center gap-2 font-medium">
              {now.name} plan {ends && <Badge tone="warn">Cancelled</Badge>}
            </h3>
            <p className="mt-2 flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-display text-[28px] leading-none font-medium tracking-tight tabular-nums">
                {format(now.price)}
              </span>
              <span className="text-muted-foreground">{period}</span>
            </p>
          </div>
          <Popover
            align="end"
            variant="secondary"
            onClick={() => setPick(plan)}
            panelClassName="w-76"
            button={
              <>
                Change plan <PikaIcon icon={ChevronDownIcon} />
              </>
            }
          >
            {close => (
              <form
                onSubmit={e => {
                  e.preventDefault();
                  onPlan(pick);
                  close();
                }}
              >
                <fieldset>
                  <legend className="sr-only">Plan</legend>
                  {plans.map(p => (
                    <label
                      key={p.id}
                      className="has-checked:bg-foreground/7 hover:bg-accent flex cursor-pointer gap-2.5 rounded-md p-2.5"
                    >
                      <input
                        type="radio"
                        name="plan"
                        value={p.id}
                        checked={p.id === pick}
                        onChange={() => setPick(p.id)}
                        className="border-input bg-card checked:border-primary mt-0.5 size-4 shrink-0 cursor-pointer appearance-none rounded-full border checked:border-5"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex justify-between gap-2 font-medium">
                          {p.name}
                          <span className="font-figure">{format(p.price)}</span>
                        </span>
                        <span className="text-muted-foreground mt-0.5 block text-xs">
                          {p.about}
                        </span>
                      </span>
                    </label>
                  ))}
                </fieldset>
                <Button type="submit" disabled={pick === plan} className="mt-1.5 w-full">
                  {pick === plan ? `${now.name} is your plan` : `Switch to ${next.name}`}
                </Button>
              </form>
            )}
          </Popover>
        </div>
        <p className="text-muted-foreground mt-2 text-xs">
          {now.about}. {ends ? "Ends" : "Renews"} on {renews}.
        </p>
      </div>

      <ul className={cn(tile, "mt-1.5 space-y-3")}>
        {limits.map(l => {
          const share = clamp((l.used / l.limit) * 100, 0, 100);
          const near = share >= 90;
          return (
            <li
              key={l.label}
              className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 @sm:grid-cols-[7rem_1fr_7.5rem]"
            >
              <span className="flex items-center gap-1.5">
                {l.label}
                {near && (
                  <Lamp status="warn" className="[&_svg]:size-2.5">
                    <span className="sr-only">Almost full</span>
                  </Lamp>
                )}
              </span>
              <span
                role="meter"
                aria-label={l.label}
                aria-valuenow={l.used}
                aria-valuemin={0}
                aria-valuemax={l.limit}
                className="bg-foreground/8 h-1.5 overflow-hidden rounded-full @max-sm:order-last @max-sm:col-span-2"
              >
                <span
                  className={cn(
                    "block h-full rounded-full transition-[width] duration-200 motion-reduce:transition-none",
                    near ? "bg-warn" : "bg-chart-1",
                  )}
                  style={{ width: `${share}%` }}
                />
              </span>
              <span className="font-figure text-right text-xs whitespace-nowrap">
                {number(l.used)}
                <span className="text-muted-foreground">
                  {" "}
                  of {number(l.limit)}
                  {l.unit && ` ${l.unit}`}
                </span>
              </span>
            </li>
          );
        })}
      </ul>

      {addon && (
        <div className={cn(tile, "mt-1.5 flex items-center gap-4")}>
          <div className="min-w-0 flex-1">
            <p className="font-medium">{addon.name}</p>
            <p className="text-muted-foreground mt-0.5 text-xs text-pretty">{addon.about}</p>
          </div>
          <span className="font-figure text-xs whitespace-nowrap">+{format(addon.price)}</span>
          <Switch
            aria-label={addon.name}
            checked={addon.on}
            onChange={e => onAddon?.(e.target.checked)}
          />
        </div>
      )}

      <div className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2 pt-1.5 pr-1 pl-3.5">
        {asking ? (
          <>
            <p className="min-w-0 flex-1 basis-48 py-1 text-xs text-pretty">
              Cancel the {now.name} plan? It stays on until {renews}.
            </p>
            <div className="ml-auto flex gap-1.5">
              <Button size="sm" variant="ghost" autoFocus onClick={() => setAsking(false)}>
                Keep it
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  setAsking(false);
                  onCancel(true);
                }}
              >
                Cancel plan
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="text-muted-foreground text-xs" aria-live="polite">
              {ends ? (
                "No more payments"
              ) : (
                <>
                  Next payment{" "}
                  <span className="text-foreground font-figure font-medium">{format(total)}</span>
                </>
              )}
            </p>
            <Button
              size="sm"
              variant="ghost"
              className="ml-auto"
              onClick={() => (ends ? onCancel(false) : setAsking(true))}
            >
              {ends ? "Keep the plan" : "Cancel plan"}
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
