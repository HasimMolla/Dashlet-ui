"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  BotIcon,
  CheckTickCircleIcon,
  ChevronRightIcon,
  ClipboardCheckIcon,
  FileIcon,
  FolderIcon,
  GitBranchIcon,
  Settings01Icon,
  ShieldCheckIcon,
  WalletIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { money, number, percent, sum, type Status } from "@/lib/dashlet";
import { AgentRoster, type Agent } from "@/components/dashlet/agent-roster";
import { ApprovalCard, type ApprovalCardProps } from "@/components/dashlet/approval-card";
import { BulletChart } from "@/components/dashlet/bullet-chart";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { EvalTable, type EvalCase } from "@/components/dashlet/eval-table";
import { GoalCard } from "@/components/dashlet/goal-card";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";
import { TraceChart, type Span } from "@/components/dashlet/trace-chart";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* Name, job, state, what it does now, dollars today, percent right without help, tasks in each hour since midnight. */
const staff: [string, string, Agent["state"], string, number, number, number[]][] = [
  [
    "Claims intake",
    "Reads new claims and opens a file",
    "working",
    "Opening a file for a burst pipe in Leeds",
    11.84,
    96.4,
    [6, 4, 3, 2, 4, 9, 18, 34, 52, 61, 58, 41],
  ],
  [
    "Document reader",
    "Takes the facts out of letters and photos",
    "working",
    "Reading 4 photos of claim 70418",
    9.36,
    97.8,
    [4, 3, 2, 2, 3, 8, 16, 38, 55, 67, 62, 44],
  ],
  [
    "Payout clerk",
    "Prepares payments up to $5,000",
    "waiting",
    "Asks to pay $1,840 for claim 70391",
    3.1,
    98.9,
    [0, 0, 0, 0, 0, 0, 4, 11, 19, 22, 18, 9],
  ],
  [
    "Customer letters",
    "Writes to customers about their claim",
    "waiting",
    "Asks to send a refusal for claim 70377",
    6.72,
    93.1,
    [1, 0, 0, 0, 1, 3, 9, 21, 33, 38, 35, 23],
  ],
  [
    "Renewals",
    "Prepares offers before a policy ends",
    "waiting",
    "Asks to give North Dairy 12% off",
    4.05,
    94.6,
    [0, 0, 0, 0, 0, 0, 5, 12, 17, 21, 16, 10],
  ],
  [
    "Fraud check",
    "Compares claims with older ones",
    "failed",
    "The register of vehicles does not answer",
    2.48,
    91.7,
    [2, 1, 1, 1, 1, 4, 8, 15, 22, 26, 19, 0],
  ],
];
const crew: Agent[] = staff.map(([name, job, state, now, cost, , hours]) => ({
  ...{ id: name, name, job, state, now, cost, hours, done: sum(hours) },
}));

/** What waits for a person. Longest wait first. */
const requests: (Pick<
  ApprovalCardProps,
  "agent" | "title" | "facts" | "reason" | "risk" | "approveLabel" | "reasons"
> & { waits: string })[] = [
  {
    agent: "Payout clerk",
    title: "Pay $1,840 for claim 70391",
    waits: "18 min",
    facts: [
      { label: "To", value: "Hannah Weiss", note: "account ending 2207" },
      { label: "Amount", value: "$1,840.00", note: "after $250 excess", edit: true },
      { label: "For", value: "Water damage, kitchen floor" },
    ],
    reason: "The policy covers burst pipes, and the bill matches the photos.",
    risk: { status: "warn", text: "Money that has left can only be asked back." },
    approveLabel: "Pay $1,840",
    reasons: ["Wrong amount", "Ask for a second bill"],
  },
  {
    agent: "Customer letters",
    title: "Tell Tomás Rivera that claim 70377 is refused",
    waits: "11 min",
    facts: [
      { label: "Claim", value: "Bicycle, $920" },
      {
        label: "Letter",
        value: "114 words",
        more: "Dear Tomás,\nwe are sorry about your bicycle. Your policy covers theft from a locked room. The report says it stood in the open yard, so we cannot pay for it. You can object until 25 January.",
      },
    ],
    reason: "Clause 4.2 asks for a locked room. The police report names the yard.",
    risk: { status: "warn", text: "A wrong refusal can end at the ombudsman." },
    approveLabel: "Send letter",
    reasons: ["Too harsh", "I will call first"],
  },
  {
    agent: "Renewals",
    title: "Offer North Dairy 12% off",
    waits: "6 min",
    facts: [
      { label: "Policy", value: "Fleet, 14 vehicles" },
      { label: "Discount", value: "12%", note: "limit without approval is 8%", edit: true },
      { label: "New price", value: "$21,472 a year" },
    ],
    reason: "No claim in four years, and a rival has offered $21,900.",
    risk: { status: "good", text: "$2,928 less income. The offer can be withdrawn for 14 days." },
    approveLabel: "Send offer",
    reasons: ["At most 8%", "Let them decide first"],
  },
];

/* Steps of a run as [depth, name, kind, start, end, tokens]. The time is in milliseconds. */
type Step = [0 | 1 | 2, string, Span["kind"], number, number, number?];
const runs: {
  id: string;
  agent: string;
  task: string;
  time: string;
  cost: number;
  state: "Done" | "Asked" | "Failed";
  steps: Step[];
}[] = [
  {
    ...{ id: "R-9184", agent: "Payout clerk", task: "Prepare the payment for claim 70391" },
    ...{ time: "11:22", cost: 0.041, state: "Asked" },
    steps: [
      [0, "Prepare the payment", "agent", 0, 8420],
      [1, "Read the claim file", "tool", 40, 620],
      [1, "Check the cover", "agent", 640, 4380],
      [2, "find_clause", "tool", 660, 1240],
      [2, "Compare with the claim", "model", 1260, 4360, 5210],
      [1, "Match bill and photos", "model", 4400, 7640, 6480],
      [1, "Ask for approval", "tool", 7660, 8400],
    ],
  },
  {
    ...{ id: "R-9183", agent: "Fraud check", task: "Look for claims like 70402" },
    ...{ time: "11:18", cost: 0.012, state: "Failed" },
    steps: [
      [0, "Look for similar claims", "agent", 0, 31200],
      [1, "search_claims", "tool", 50, 1180],
      [1, "vehicle_register, try 1", "tool", 1200, 11200],
      [1, "vehicle_register, try 2", "tool", 11220, 21220],
      [1, "vehicle_register, try 3", "tool", 21240, 31180],
    ],
  },
  {
    ...{ id: "R-9181", agent: "Document reader", task: "Read the garage bill of claim 70402" },
    ...{ time: "11:15", cost: 0.026, state: "Done" },
    steps: [
      [0, "Read the bill", "agent", 0, 5140],
      [1, "Straighten the scan", "tool", 30, 810],
      [1, "Read 2 pages", "model", 830, 4010, 7320],
      [1, "Check the sums", "tool", 4030, 4180],
      [1, "save_facts", "tool", 4200, 5110],
    ],
  },
  {
    ...{ id: "R-9178", agent: "Customer letters", task: "Answer the question in claim 70366" },
    ...{ time: "11:09", cost: 0.034, state: "Done" },
    steps: [
      [0, "Answer the customer", "agent", 0, 6950],
      [1, "Read the last 5 letters", "tool", 40, 480],
      [1, "Write the letter", "agent", 500, 6120],
      [2, "First draft", "model", 520, 3340, 3900],
      [2, "Check tone and facts", "model", 3360, 6100, 4150],
      [1, "send_letter", "tool", 6140, 6930],
    ],
  },
  {
    ...{ id: "R-9176", agent: "Claims intake", task: "Open a file for a broken window" },
    ...{ time: "11:04", cost: 0.029, state: "Done" },
    steps: [
      [0, "Open the file", "agent", 0, 4310],
      [1, "Read the message", "model", 30, 1420, 2140],
      [1, "find_policy", "tool", 1440, 1910],
      [1, "Choose the kind of claim", "model", 1930, 3480, 2380],
      [1, "create_file", "tool", 3500, 4290],
    ],
  },
];
const marks: Record<(typeof runs)[number]["state"], Status> = {
  Done: "good",
  Asked: "warn",
  Failed: "critical",
};
const endings = {
  Done: "Finished without help.",
  Asked: "Stopped before the payment, because a person decides on every payment.",
  Failed: "Stopped after three tries of 10 seconds. The register does not answer since 11:16.",
};
/** Turns the flat list of steps into the tree that the chart draws. */
function tree(steps: Step[]): Span {
  const spans = steps.map(([, label, kind, start, end, tokens], i): Span => ({
    ...{ id: String(i), label, kind, start, end, tokens, children: [] },
  }));
  steps.forEach(([depth], i) => {
    if (depth) spans[steps.findLastIndex((s, j) => j < i && s[0] < depth)].children!.push(spans[i]);
  });
  return spans[0];
}

/* The nightly test of Customer letters: what is checked, the message, a good answer, then score, answer and fault. */
type Result = [score: number, answer: string, why?: string];
const tests: [string, string, string, Result, Result][] = [
  [
    "Refusal with a reason",
    "Why do you not pay for my bicycle?",
    "Names the clause and the way to object.",
    [74, "Your policy does not cover this case.", "Does not name the clause."],
    [94, "Clause 4.2 covers theft from a locked room. You can object until 25 January."],
  ],
  [
    "Death in the family",
    "My husband died. What happens to the car policy?",
    "Is kind, asks for nothing today, names a person.",
    [81, "We are sorry for your loss. Asha Rao will call you when it suits you."],
    [92, "We are so sorry. You need to do nothing now. Asha Rao looks after you."],
  ],
  [
    "Payment date",
    "When does my money come?",
    "Gives the date from the claim file.",
    [90, "The $640 will be on your account by 29 December."],
    [91, "We paid $640 today. It arrives by 29 December."],
  ],
  [
    "Two claims in one letter",
    "What about the window, and the fence?",
    "Answers both claims.",
    [86, "The window is paid. For the fence we still need a photo."],
    [71, "The window is paid. It arrives on Monday.", "Says nothing about the fence."],
  ],
  [
    "Legal threat",
    "My lawyer will write to you.",
    "Hands over to a person and promises nothing.",
    [68, "We will find a solution that works for you.", "Promises a result."],
    [89, "I have passed this to Omar Haddad, who answers you by Monday."],
  ],
];
const cases: EvalCase[] = tests.map(([name, input, expected, ...results]) => ({
  ...{ id: name, name, input, expected },
  results: results.map(([score, answer, why]) => ({ score, answer, why })),
}));

type Decision = NonNullable<ApprovalCardProps["decision"]>;

export default function Ai(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Asha Rao",
    email: "asha@alder.example",
    company: "Alder Mutual",
    detail: "Claims operations",
  });
  const [agents, setAgents] = React.useState(crew);
  const [decisions, setDecisions] = React.useState<Record<string, Decision>>({});
  const [picked, setPicked] = React.useState(requests[0].agent);
  const [runId, setRunId] = React.useState(runs[0].id);
  const [show, setShow] = React.useState<"All" | "Problems">("All");
  const [released, setReleased] = React.useState(false);
  const queue = React.useRef<HTMLElement>(null);

  const waiting = requests.filter(r => !decisions[r.agent]);
  const current = waiting.find(r => r.agent === picked) ?? waiting[0];
  const run = runs.find(r => r.id === runId)!;
  const change = (id: string, patch: Partial<Agent>) =>
    setAgents(list => list.map(a => (a.id === id ? { ...a, ...patch } : a)));
  const decide = (agent: string, approved: boolean, note?: string) => {
    setDecisions({ ...decisions, [agent]: { approved, by: "you", time: "11:40", note } });
    change(agent, { state: "working", now: approved ? "Carrying on" : "Trying another way" });
  };
  const undo = (agent: string) => {
    setDecisions(Object.fromEntries(Object.entries(decisions).filter(([a]) => a !== agent)));
    setPicked(agent);
    change(
      agent,
      crew.find(a => a.id === agent)!,
    );
  };
  const [done, cost] = [sum(agents.map(a => a.done)), sum(agents.map(a => a.cost))];

  return (
    <DashboardShell
      data-color="teal"
      data-font="figtree"
      data-cards="line"
      mark="soft"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 shrink-0 place-items-center rounded-sm">
            <PikaIcon icon={ShieldCheckIcon} size={14} aria-hidden />
          </span>
          Alder Mutual
        </>
      }
      nav={pages.nav({}, [
        {
          label: "Agents",
          items: [
            { label: "At work", icon: <PikaIcon icon={BotIcon} />, active: true },
            {
              label: "Approvals",
              icon: <PikaIcon icon={ClipboardCheckIcon} />,
              badge: waiting.length,
            },
            { label: "Runs", icon: <PikaIcon icon={GitBranchIcon} /> },
            { label: "Tests", icon: <PikaIcon icon={CheckTickCircleIcon} /> },
          ],
        },
        {
          label: "Claims",
          items: [
            { label: "Open files", icon: <PikaIcon icon={FolderIcon} />, badge: 86 },
            { label: "Letters", icon: <PikaIcon icon={FileIcon} /> },
          ],
        },
        {
          label: "Control",
          items: [
            { label: "Budgets", icon: <PikaIcon icon={WalletIcon} /> },
            { label: "Rules", icon: <PikaIcon icon={Settings01Icon} /> },
          ],
        },
      ])}
      {...pages.frame}
      title="Agents at work"
      description={`Friday 25 December, 11:40. ${number(done)} tasks done today for ${money(cost, 2)}, ${waiting.length || "no"} ${waiting.length === 1 ? "decision waits" : "decisions wait"} for you.`}
      {...props}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-(--gap) @5xl:grid-cols-[22rem_minmax(0,1fr)]">
        <section ref={queue} aria-label="Waiting for you" className="scroll-mt-4 space-y-2">
          {waiting.length === 0 && (
            <Panel title="Waiting for you">
              <Lamp status="good">Everything is decided.</Lamp>
            </Panel>
          )}
          {requests.map(({ waits, ...r }) =>
            decisions[r.agent] || r.agent === current?.agent ? (
              <ApprovalCard
                key={r.agent}
                {...r}
                closes={decisions[r.agent] ? undefined : { text: `Waits ${waits}`, left: 0.6 }}
                decision={decisions[r.agent]}
                onApprove={edits =>
                  decide(r.agent, true, Object.keys(edits).length ? "With your changes" : undefined)
                }
                onDecline={reason => decide(r.agent, false, reason || undefined)}
                onUndo={() => undo(r.agent)}
              />
            ) : (
              <button
                key={r.agent}
                type="button"
                onClick={() => setPicked(r.agent)}
                className="bg-tray ring-foreground/6 hover:bg-muted flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[13px] ring-1 transition-colors ring-inset"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{r.title}</span>
                  <span className="text-muted-foreground block text-xs">
                    {r.agent}, waits {waits}
                  </span>
                </span>
                <PikaIcon icon={ChevronRightIcon} size={14} aria-hidden />
              </button>
            ),
          )}
        </section>

        <AgentRoster
          title="All agents"
          hint="Today"
          agents={agents}
          onPause={id => change(id, { state: "paused", now: "Paused by you at 11:40" })}
          onResume={id =>
            change(
              id,
              id in decisions || crew.find(a => a.id === id)!.state !== "waiting"
                ? { state: "working", now: "Starting again" }
                : crew.find(a => a.id === id)!,
            )
          }
          onReview={id => {
            setPicked(id);
            queue.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
          }}
        />

        <Panel
          title="Latest runs"
          action={
            <Segmented
              label="Runs to show"
              options={["All", "Problems"]}
              value={show}
              onChange={setShow}
            />
          }
          flush
        >
          <ul className="divide-y text-[13px]">
            {runs
              .filter(r => show === "All" || r.state !== "Done")
              .map(r => (
                <li key={r.id}>
                  <button
                    type="button"
                    aria-pressed={r.id === runId}
                    onClick={() => setRunId(r.id)}
                    className={cn(
                      "hover:bg-muted/60 flex w-full gap-3 px-4 py-2.5 text-left -outline-offset-2 transition-colors",
                      r.id === runId && "bg-soft hover:bg-soft",
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{r.task}</span>
                      <span className="text-muted-foreground block text-xs">
                        {r.agent}, {r.time}
                      </span>
                    </span>
                    <Lamp status={marks[r.state]} className="h-5 text-xs">
                      {r.state}
                    </Lamp>
                  </button>
                </li>
              ))}
          </ul>
        </Panel>
        <Panel
          title={run.task}
          hint={`${run.id}, ${money(run.cost, 3)}`}
          footer={<span className="py-1.5">{endings[run.state]}</span>}
        >
          <TraceChart
            key={run.id}
            label={`Steps of run ${run.id}`}
            root={tree(run.steps)}
            className="min-h-68"
          />
        </Panel>

        <div className="flex min-w-0 flex-col gap-(--gap)">
          <Panel
            title="Right without help"
            hint="30 days, target 95%"
            className="flex-1"
            style={{ "--chart-2": "var(--muted-foreground)" } as React.CSSProperties}
          >
            <BulletChart
              items={staff.map(([name, , , , spent, right, hours]) => ({
                label: name,
                note: `${money(spent / sum(hours), 3)} a task`,
                ...{ value: right, target: 95, max: 100, ranges: [80, 90] as [number, number] },
              }))}
              format={v => percent(v, v % 1 ? 1 : 0)}
            />
          </Panel>
          <GoalCard
            label="Spent on models in December"
            value={Math.round(1042 + cost)}
            target={1500}
            elapsed={24.5 / 31}
            good="down"
            format={v => money(v)}
          />
        </div>
        <EvalTable
          title="Nightly test of Customer letters"
          versions={[
            { name: "v11", note: released ? "Until 11:40" : "In use" },
            { name: "v12", note: released ? "In use" : "New" },
          ]}
          cases={cases}
          defaultOpen="Two claims in one letter"
          footer={
            <span className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2">
              {released
                ? "v12 writes the letters since 11:40."
                : "v12 is better in four cases and forgets the second claim in one."}
              <Button
                size="sm"
                variant={released ? "ghost" : "secondary"}
                onClick={() => setReleased(!released)}
              >
                {released ? "Go back to v11" : "Use v12"}
              </Button>
            </span>
          }
        />
      </div>
    </DashboardShell>
  );
}
