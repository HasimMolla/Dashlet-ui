"use client";

import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import { ArrowRightIcon, CheckTickCircleIcon } from "@pikaicons/core-free";
import { skill } from "@/config/agents";
import { BarList } from "@/components/dashlet/bar-list";
import { buttonStyles } from "@/components/dashlet/button";
import { FunnelChart } from "@/components/dashlet/funnel-chart";
import { Loader } from "@/components/dashlet/loader";
import { Panel } from "@/components/dashlet/panel";
import { StatCard } from "@/components/dashlet/stat-card";
import { ConnectTabs } from "@/components/site/connect-tabs";
import { useCycle } from "@/components/site/home/motion";
import { CopyButton } from "@/components/site/copy-button";
import { cn } from "@/lib/utils";

const calls = [
  ["list_parts", "Charts and cards", "46 parts"],
  ["get_part", "funnel-chart", "props and an example"],
  ["build_dashboard", "5 cards, top bar", "a link and a command"],
];

/** What an agent and the library say to each other, and what comes out. */
function Session() {
  const { ref, at } = useCycle(14, 850);
  /* 0 shows everything, which is also what a visitor without motion gets. Then it starts over. */
  const step = at || 14;
  const from = (n: number, more?: string) =>
    cn(
      "transition-[opacity,translate] duration-300",
      step < n && "translate-y-2 opacity-0 duration-0",
      more,
    );
  const running = (i: number) => step === i + 2;
  return (
    <div
      ref={ref}
      className="come bg-card shadow-raised min-w-0 overflow-hidden rounded-xl text-[13px]"
    >
      <div className="space-y-4 p-4 sm:p-5">
        <p
          className={from(
            1,
            "bg-tray ml-auto w-fit max-w-[85%] rounded-lg rounded-br-xs px-3.5 py-2.5 leading-relaxed",
          )}
        >
          Build a pipeline screen for our CRM: stages, win rate and the deals that went quiet.
        </p>
        <ol className="space-y-2">
          {calls.map(([tool, what, result], i) => (
            <li key={tool} className={from(i + 2, "flex items-center gap-2.5")}>
              {running(i) ? (
                <Loader aria-hidden className="shrink-0" />
              ) : (
                <PikaIcon
                  icon={CheckTickCircleIcon}
                  size={16}
                  className="text-good-text shrink-0"
                />
              )}
              <span className="font-mono text-xs">{tool}</span>
              <span className="text-muted-foreground truncate">{what}</span>
              <span className="text-muted-foreground ml-auto shrink-0 text-xs max-sm:hidden">
                {running(i) ? "" : result}
              </span>
            </li>
          ))}
        </ol>
        <p className={from(5, "max-w-[56ch] leading-relaxed")}>
          Done. Four deals have had no reply for more than a week, so I put them next to the stages.
          Look at it first, then add it with the command.
        </p>
      </div>
      <div
        className="bg-background grid grid-cols-6 gap-2.5 border-t p-3 max-sm:grid-cols-2 sm:p-4"
        inert
      >
        <StatCard
          className={from(6, "col-span-2 max-sm:col-span-1")}
          label="Open"
          value="$658K"
          delta={6.4}
        />
        <StatCard
          className={from(7, "col-span-2 max-sm:col-span-1")}
          label="Win rate"
          value="38%"
          delta={3}
          deltaSuffix=" pts"
        />
        <StatCard
          className={from(8, "col-span-2 max-sm:hidden")}
          label="Time to close"
          value="34 days"
          delta={-3}
          deltaSuffix=" days"
          good="down"
        />
        <Panel title="Pipeline" className={from(9, "col-span-4 max-sm:col-span-2")}>
          <FunnelChart
            label="Pipeline"
            height={170}
            data={[
              { label: "Talking", value: 42 },
              { label: "Trial", value: 27 },
              { label: "Offer", value: 14 },
              { label: "Won", value: 9 },
            ]}
          />
        </Panel>
        <Panel title="Gone quiet" hint="Days" className={from(10, "col-span-2 max-sm:hidden")}>
          <BarList
            items={[
              { label: "Volt Garage", value: 19 },
              { label: "Pinecrest Hotels", value: 14 },
              { label: "North Dairy", value: 11 },
              { label: "Oakline Homes", value: 9 },
            ]}
          />
        </Panel>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t p-3 sm:px-4">
        <Link href="/playground" className={buttonStyles({ size: "sm" })}>
          Open in the playground
        </Link>
        <span className="text-muted-foreground text-xs">
          Change it by hand, then copy the code.
        </span>
      </div>
    </div>
  );
}

export const Connect = () => (
  <div className="grid gap-x-16 gap-y-12 px-4 py-20 sm:px-10 sm:py-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
    <div className="come min-w-0">
      <h2 className="font-display max-w-[15ch] text-[2.1rem] leading-[1.06] font-medium tracking-[-0.035em] text-balance sm:text-5xl">
        Your coding agent builds with it too
      </h2>
      <p className="text-muted-foreground mt-5 max-w-[46ch] text-base leading-relaxed text-pretty">
        Connect the MCP server and ask in plain words. The agent looks up real parts and real props,
        and hands you a screen you can open and finish by hand.
      </p>
      <ConnectTabs className="mt-8" />
      <div className="mt-7 border-t pt-6">
        <p className="text-[13px] font-medium">Working offline, or without MCP?</p>
        <p className="text-muted-foreground mt-1 max-w-[50ch] text-[13px] leading-relaxed">
          The skill puts the same knowledge into your project as files the agent reads.
        </p>
        <div className="bg-tray ring-foreground/6 mt-3 flex items-center gap-2 rounded-lg py-1 pr-1.5 pl-3.5 ring-1 ring-inset">
          <code className="min-w-0 flex-1 overflow-x-auto font-mono text-[12.5px] whitespace-nowrap">
            {skill}
          </code>
          <CopyButton text={skill} label="Copy the command" />
        </div>
      </div>
      <Link
        href="/skill"
        className="text-primary-text mt-6 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium hover:underline"
      >
        How agents work with Dashlet <PikaIcon icon={ArrowRightIcon} size={15} />
      </Link>
    </div>
    <Session />
  </div>
);
