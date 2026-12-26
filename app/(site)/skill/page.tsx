import type { Metadata } from "next";
import Link from "next/link";
import { readdirSync } from "node:fs";
import { PikaIcon } from "@pikaicons/react";
import { ArrowRightIcon } from "@pikaicons/core-free";
import { skill } from "@/config/agents";
import { site } from "@/config/site";
import { read } from "@/lib/registry";
import { BarChart } from "@/components/dashlet/bar-chart";
import { buttonStyles } from "@/components/dashlet/button";
import { LineChart } from "@/components/dashlet/line-chart";
import { Panel } from "@/components/dashlet/panel";
import { StatCard } from "@/components/dashlet/stat-card";
import { UptimeStrip } from "@/components/dashlet/uptime-strip";
import { ConnectTabs } from "@/components/site/connect-tabs";
import { CopyButton } from "@/components/site/copy-button";
import { Heading, Section } from "@/components/site/frame";
import { SkillFiles } from "@/components/site/skill-files";

export const metadata: Metadata = {
  title: "For coding agents",
  description: `The ${site.name} skill and MCP server: your coding agent picks the right chart, reads real props and builds whole dashboards.`,
};

const folder = "skills/dashlet";
const files = [
  "SKILL.md",
  ...readdirSync(/* turbopackIgnore: true */ `${process.cwd()}/${folder}/references`)
    .filter(f => f.endsWith(".md"))
    .sort()
    .map(f => `references/${f}`),
].map(name => ({ name, text: read(`${folder}/${name}`) }));

const compare = [
  ["What it is", "Text files in your repository", "A connection to this site"],
  ["Knows every part and its props", "Yes", "Yes, always the newest"],
  ["Builds a screen you can open and change", "No", "Yes, as a playground link"],
  ["Works without internet", "Yes", "No"],
  ["Shared with the team", "By Git, like your code", "By one file in the repository"],
  ["Costs", "Free", "Free, without an account"],
];

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((month, i) => ({
  month,
  revenue: [182, 190, 204, 221, 236, 258][i],
  tickets: [640, 612, 655, 540, 498, 431][i],
}));
const days = Array.from({ length: 45 }, (_, i) => ({
  label: `Day ${i + 1}`,
  status: i === 17 ? ("warn" as const) : i === 31 ? ("critical" as const) : ("good" as const),
}));

const rules = [
  {
    title: "A figure says what it is compared with",
    text: "A number alone is neither good nor bad. The skill always asks for the period before it.",
    show: (
      <StatCard
        label="Monthly revenue"
        value="$258,400"
        delta={9.3}
        compare="vs November"
        trend={months.map(m => m.revenue)}
      />
    ),
  },
  {
    title: "Two measures are two charts",
    text: "Dollars and tickets on two axes can be made to say anything. Side by side they stay honest.",
    show: (
      <div className="grid grid-cols-2 gap-2.5">
        <Panel title="Revenue" hint="Thousands">
          <LineChart
            label="Revenue"
            height={118}
            data={months}
            x="month"
            series={[{ key: "revenue", label: "Revenue" }]}
          />
        </Panel>
        <Panel title="Tickets">
          <BarChart
            label="Tickets"
            height={118}
            data={months}
            x="month"
            series={[{ key: "tickets", label: "Tickets" }]}
          />
        </Panel>
      </div>
    ),
  },
  {
    title: "Colour never speaks alone",
    text: "Green, amber and red always come with a shape or a word, so everyone can read them.",
    show: (
      <Panel title="Payments" hint="Last 45 days">
        <UptimeStrip label="Payments" days={days} />
      </Panel>
    ),
  },
];

export default function Skill() {
  return (
    <>
      <Section className="border-t-0">
        <div className="grid items-center gap-x-14 gap-y-12 px-4 pt-14 pb-20 sm:px-10 sm:pt-20 sm:pb-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="min-w-0">
            <h1 className="font-display max-w-[14ch] text-[2.6rem] leading-[1.03] font-medium tracking-[-0.04em] text-balance sm:text-6xl">
              Teach your agent to build dashboards
            </h1>
            <p className="text-muted-foreground mt-6 max-w-[44ch] text-lg leading-relaxed text-pretty">
              The skill tells it which part answers which question, how to use it, and what a good
              screen looks like. Anyone can use it, in any coding agent that reads skills.
            </p>
            <div className="bg-tray ring-foreground/6 mt-8 flex max-w-lg items-center gap-2 rounded-xl py-1.5 pr-2 pl-4 ring-1 ring-inset">
              <code className="min-w-0 flex-1 [scrollbar-width:none] overflow-x-auto font-mono text-[13px] whitespace-nowrap">
                {skill}
              </code>
              <CopyButton text={skill} label="Copy the command" />
            </div>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link href="#mcp" className={buttonStyles()}>
                Connect the MCP server
              </Link>
              <a
                href={`${site.repo}/tree/main/${folder}`}
                className={buttonStyles({ variant: "secondary" })}
              >
                See it on GitHub
              </a>
            </div>
          </div>
          <SkillFiles files={files} />
        </div>
      </Section>

      <Section>
        <Heading title="What it teaches">
          Three of the rules in the file, and what they look like on a screen.
        </Heading>
        <ul className="grid gap-4 px-4 pb-20 sm:px-10 sm:pb-28 lg:grid-cols-3">
          {rules.map(r => (
            <li
              key={r.title}
              className="bg-tray ring-foreground/6 flex min-w-0 flex-col rounded-2xl p-1.5 ring-1 ring-inset"
            >
              <div className="bg-background pixels shadow-raised grid h-64 content-center rounded-xl p-4 [--fade-at:120%]">
                {r.show}
              </div>
              <div className="px-3.5 pt-4 pb-3.5">
                <h3 className="text-[15px] font-medium">{r.title}</h3>
                <p className="text-muted-foreground mt-1 text-sm leading-relaxed text-pretty">
                  {r.text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="mcp" className="scroll-mt-15">
        <Heading
          title="Or connect the MCP server"
          action={
            <Link
              href="/docs/mcp"
              className="text-primary-text inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
            >
              Read the guide <PikaIcon icon={ArrowRightIcon} size={15} />
            </Link>
          }
        >
          The same knowledge, always up to date. It can also build a screen and hand you the link.
        </Heading>
        <div className="grid gap-x-14 gap-y-10 px-4 pb-20 sm:px-10 sm:pb-28 lg:grid-cols-2">
          <ConnectTabs />
          <div className="bg-tray ring-foreground/6 min-w-0 self-start overflow-x-auto rounded-xl p-1.5 ring-1 ring-inset">
            <table className="bg-card shadow-raised w-full min-w-[30rem] rounded-lg text-left text-[13px]">
              <thead>
                <tr className="border-b">
                  <td className="px-4 py-2.5" />
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Skill
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    MCP server
                  </th>
                </tr>
              </thead>
              <tbody>
                {compare.map(([what, a, b]) => (
                  <tr key={what} className="border-b last:border-0">
                    <th scope="row" className="text-muted-foreground px-4 py-2.5 font-normal">
                      {what}
                    </th>
                    <td className="px-4 py-2.5">{a}</td>
                    <td className="px-4 py-2.5">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Section>
    </>
  );
}
