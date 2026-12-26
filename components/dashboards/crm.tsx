"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  BuildingApartmentTwoIcon,
  CalendarCheckIcon,
  CalendarIcon,
  ChevronLeftIcon,
  EnvelopeIcon,
  File02Icon,
  GraphBarLineIcon,
  PencilEditIcon,
  PhoneIcon,
  SearchBigIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { money, moneyShort, sum } from "@/lib/dashlet";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { Checklist } from "@/components/dashlet/checklist";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Input } from "@/components/dashlet/input";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";
import { Select } from "@/components/dashlet/select";
import { Steps } from "@/components/dashlet/steps";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

const ME = "Ines Duarte";
const owners = [ME, "Raj Patel", "Nora Quinn"];
const stages = ["Enquiry", "Samples", "Offer", "Contract", "Customer"];

/* Days count from 1 December, so 25 is today and -3 is 27 November. */
const today = 25;
const day = (d: number) =>
  d === today ? "Today" : d === today - 1 ? "Yesterday" : d > 0 ? `${d} Dec` : `${d + 30} Nov`;

type Kind = "Mail" | "Call" | "Meeting" | "Note";
/* Kind, day, who, subject, what was said. */
type Event = [kind: Kind, day: number, who: string, title: string, text: string];
interface Company {
  name: string;
  trade: string;
  owner: string;
  stage: number;
  /* Name, job, phone extension. */
  people: [string, string, string][];
  /* What, amount, state. The value of a company is the sum of its offers. */
  offers: [string, number, "Draft" | "Sent" | "Agreed"][];
  tasks: [string, string][];
  /* Newest first. */
  events: Event[];
  /* Written by the agent. The number is the event each sentence comes from. */
  week: [string, number][];
}

const start: Company[] = [
  {
    name: "Harbor Foods",
    trade: "Frozen fish, Bergen",
    owner: ME,
    stage: 2,
    people: [
      ["Freja Holm", "Buying", "204"],
      ["Jonas Berg", "Packing line", "231"],
    ],
    offers: [
      ["Cold boxes 6 kg, 40,000 a year", 58_400, "Sent"],
      ["Printed sleeves, 40,000", 11_200, "Sent"],
      ["Second line trial", 4_800, "Draft"],
    ],
    tasks: [
      ["Send the price for 60,000 boxes", "Today"],
      ["Ask Jonas for the pallet height", "Monday"],
    ],
    events: [
      [
        "Mail",
        24,
        "Freja Holm",
        "Price for a larger order",
        "What would 60,000 boxes a year cost?",
      ],
      [
        "Call",
        23,
        ME,
        "14 minutes with Jonas Berg",
        "The trial boxes held for 52 hours at the dock.",
      ],
      [
        "Mail",
        21,
        "Freja Holm",
        "Re: Offer 1182",
        "The board meets on 8 January. I need it by then.",
      ],
      ["Mail", 16, ME, "Offer 1182", "Cold boxes and sleeves, valid until 31 January."],
      ["Meeting", 9, ME, "Visit to the packing line", "Two lines, 18 boxes a minute on each."],
      ["Note", -2, "Raj Patel", "Now buys from Nordpak", "Their contract ends in March."],
    ],
    week: [
      ["Freja asks for a price on 60,000 boxes, half more than in the offer.", 0],
      ["The trial went well: boxes stayed cold for 52 hours.", 1],
      ["Their board decides on 8 January.", 2],
    ],
  },
  {
    name: "Mint Clinic",
    trade: "Clinics, Lisbon",
    owner: ME,
    stage: 3,
    people: [
      ["Ana Lopes", "Operations", "12"],
      ["Rui Matos", "Legal", "40"],
    ],
    offers: [["Sample mailers, 120,000 a year", 36_000, "Agreed"]],
    tasks: [["Answer the question on liability", "Today"]],
    events: [
      [
        "Mail",
        25,
        "Rui Matos",
        "Contract, page 4",
        "Can we limit liability to one year of orders?",
      ],
      ["Mail", 22, ME, "Contract to sign", "As agreed on the phone, with the start on 1 February."],
      [
        "Call",
        18,
        ME,
        "9 minutes with Ana Lopes",
        "She agrees to the price and wants to start soon.",
      ],
      ["Meeting", 3, ME, "Samples on the table", "They chose the 2 mm board."],
    ],
    week: [
      ["Their lawyer wants liability limited to one year of orders.", 0],
      ["The contract went out on Tuesday.", 1],
    ],
  },
  {
    name: "Koyo Robotics",
    trade: "Robot arms, Nagoya",
    owner: "Raj Patel",
    stage: 1,
    people: [["Haruto Mori", "Logistics", "77"]],
    offers: [["Crates with foam, 900 a year", 81_000, "Draft"]],
    tasks: [["Send the second foam sample", "Tuesday"]],
    events: [
      [
        "Mail",
        23,
        "Haruto Mori",
        "Result of the drop test",
        "Passed at 80 cm, one corner broke at 1 m.",
      ],
      ["Mail", 14, "Raj Patel", "Samples are on their way", "Three crates, two kinds of foam."],
      [
        "Call",
        5,
        "Raj Patel",
        "31 minutes with Haruto Mori",
        "Each arm weighs 48 kg and ships by air.",
      ],
    ],
    week: [["The sample crate passed at 80 cm, and a corner broke at 1 m.", 0]],
  },
  {
    name: "North Dairy",
    trade: "Cheese, Aarhus",
    owner: ME,
    stage: 2,
    people: [["Mads Krog", "Owner", "1"]],
    offers: [["Cheese boxes, 25,000 a year", 14_500, "Sent"]],
    tasks: [["Call Mads about the offer", "Overdue"]],
    events: [
      ["Mail", 4, ME, "Offer 1164", "Cheese boxes in two sizes, valid until 10 January."],
      ["Call", 1, "Mads Krog", "6 minutes", "He asked for an offer with free storage."],
    ],
    week: [],
  },
  {
    name: "Lumen Schools",
    trade: "Schools, Leeds",
    owner: "Nora Quinn",
    stage: 0,
    people: [["Paul Mensah", "Purchasing", "318"]],
    offers: [["Book boxes, 6,000", 7_800, "Draft"]],
    tasks: [["Find out how many schools join", "Monday"]],
    events: [
      ["Call", 22, "Paul Mensah", "First call, 11 minutes", "Eleven schools move books in July."],
    ],
    week: [["New enquiry: eleven schools need boxes in July.", 0]],
  },
  {
    name: "Fable Studio",
    trade: "Board games, Lyon",
    owner: "Nora Quinn",
    stage: 4,
    people: [
      ["Noor Rahman", "Founder", "2"],
      ["Luc Garnier", "Production", "5"],
    ],
    offers: [["Reprint of game boxes, 8,000", 22_400, "Sent"]],
    tasks: [["Check the colour proof", "Tuesday"]],
    events: [
      [
        "Mail",
        21,
        "Luc Garnier",
        "Proof for the reprint",
        "The blue is a little too dark. New file attached.",
      ],
      ["Mail", 17, "Nora Quinn", "Offer 1185", "The same boxes as in May, 3% less for 8,000."],
      ["Note", -12, "Nora Quinn", "Fifth order arrived", "On time, no complaints."],
    ],
    week: [["Luc sent a new file, because the blue was too dark.", 0]],
  },
  {
    name: "Pinecrest Hotels",
    trade: "Hotels, Graz",
    owner: "Raj Patel",
    stage: 1,
    people: [["Tomas Vidal", "Finance", "90"]],
    offers: [["Amenity boxes, 60,000 a year", 19_200, "Draft"]],
    tasks: [["Ask whether the samples arrived", "Overdue"]],
    events: [
      ["Mail", 2, "Raj Patel", "Samples posted", "Two sizes, with and without a window."],
      ["Meeting", -8, "Raj Patel", "Video call", "They want boxes without plastic by summer."],
    ],
    week: [],
  },
];

const kinds = { Mail: EnvelopeIcon, Call: PhoneIcon, Meeting: CalendarIcon, Note: PencilEditIcon };
const quiet = (c: Company) => today - c.events[0][1];
const worth = (c: Company) => sum(c.offers.map(o => o[1]));
const views: Record<string, (c: Company) => boolean> = {
  "All companies": () => true,
  "My companies": c => c.owner === ME,
  "Waiting for an answer": c => c.stage === 2 || c.stage === 3,
  "Quiet for two weeks": c => quiet(c) >= 14,
};

export default function Crm(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: ME,
    email: "ines@marlow.example",
    company: "Marlow Packaging",
    detail: "Sales, north and west",
  });
  const [companies, setCompanies] = React.useState(start);
  const [view, setView] = React.useState("All companies");
  const [query, setQuery] = React.useState("");
  const [name, setName] = React.useState(start[0].name);
  const [reading, setReading] = React.useState(false);
  const [kind, setKind] = React.useState<"All" | Kind>("All");
  const [source, setSource] = React.useState<Event>();
  const [done, setDone] = React.useState<string[]>([]);
  const [draft, setDraft] = React.useState("");

  const open = companies.find(c => c.name === name)!;
  /* The record as the agent read it this morning. */
  const before = start.find(c => c.name === name)!;
  const shown = companies.filter(
    c => views[view](c) && `${c.name} ${c.trade}`.toLowerCase().includes(query.toLowerCase()),
  );
  const change = (part: Partial<Company>) =>
    setCompanies(list => list.map(c => (c.name === name ? { ...c, ...part } : c)));
  const log = (title: string, text: string): Event[] => [
    ["Note", today, ME, title, text],
    ...open.events,
  ];
  const choose = (next: string) => {
    setName(next);
    setReading(true);
    setKind("All");
    setSource(undefined);
  };

  return (
    <DashboardShell
      data-color="blue"
      data-font="onest"
      data-cards="line"
      navLook="tint"
      mark="soft"
      mainClassName="grid content-start p-0 @5xl:grid-cols-[17.5rem_minmax(0,1fr)] @5xl:p-0"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 place-items-center rounded-sm text-[13px] font-semibold">
            M
          </span>
          Marlow Packaging
        </>
      }
      nav={pages.nav({}, [
        {
          items: [
            {
              label: "Companies",
              icon: <PikaIcon icon={BuildingApartmentTwoIcon} />,
              active: true,
            },
            { label: "People", icon: <PikaIcon icon={UserIcon} /> },
            { label: "Offers", icon: <PikaIcon icon={File02Icon} />, badge: 5 },
            { label: "Tasks", icon: <PikaIcon icon={CalendarCheckIcon} />, badge: 2 },
            { label: "Mail", icon: <PikaIcon icon={EnvelopeIcon} /> },
            { label: "Results", icon: <PikaIcon icon={GraphBarLineIcon} /> },
          ],
        },
      ])}
      {...pages.frame}
      {...props}
    >
      <section
        aria-label="Companies"
        className={cn(
          "text-[13px] @5xl:sticky @5xl:top-0 @5xl:h-dvh @5xl:overflow-y-auto @5xl:border-r",
          reading && "@max-5xl:hidden",
        )}
      >
        <div className="space-y-3 border-b p-3">
          <Input
            type="search"
            aria-label="Search companies"
            placeholder="Search companies"
            before={<PikaIcon icon={SearchBigIcon} />}
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <div role="group" aria-label="Saved views">
            {Object.keys(views).map(v => (
              <button
                key={v}
                type="button"
                aria-pressed={v === view}
                onClick={() => setView(v)}
                className="text-muted-foreground hover:text-foreground aria-pressed:bg-foreground/7 aria-pressed:text-foreground flex h-7.5 w-full items-center justify-between rounded-md px-2.5 font-medium"
              >
                {v}
                <span className="font-figure text-xs">{companies.filter(views[v]).length}</span>
              </button>
            ))}
          </div>
        </div>
        <ul>
          {shown.map(c => (
            <li key={c.name}>
              <button
                type="button"
                aria-current={c.name === name || undefined}
                onClick={() => choose(c.name)}
                className="hover:bg-muted aria-[current]:bg-soft aria-[current]:before:bg-primary relative grid w-full grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 border-b px-4 py-3 text-left -outline-offset-2 before:absolute before:inset-y-0 before:left-0 before:w-0.5"
              >
                <span className="truncate font-medium">{c.name}</span>
                <span className="font-figure text-right">{moneyShort(worth(c))}</span>
                <span className="text-muted-foreground truncate text-xs">{c.trade}</span>
                <span className="text-muted-foreground text-right text-xs">{stages[c.stage]}</span>
                {quiet(c) >= 14 && (
                  <span className="pt-1">
                    <Badge tone="warn">Quiet for {quiet(c)} days</Badge>
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground px-4 py-3 text-xs" aria-live="polite">
          {shown.length
            ? `${money(sum(shown.map(worth)))} in open offers`
            : "No company matches. Try another view or a shorter search."}
        </p>
      </section>

      <article
        aria-label={open.name}
        className={cn("min-w-0 p-4 @5xl:p-6", !reading && "@max-5xl:hidden")}
      >
        <Button
          size="sm"
          variant="ghost"
          className="mb-2 -ml-2 @5xl:hidden"
          onClick={() => setReading(false)}
        >
          <PikaIcon icon={ChevronLeftIcon} /> Companies
        </Button>
        <div className="@container">
          <header className="flex flex-wrap items-center gap-x-3 gap-y-3">
            <Avatar name={open.name} size="lg" />
            <div className="min-w-0 flex-1 basis-44">
              <h2 className="text-[22px] leading-tight font-medium tracking-tight">{open.name}</h2>
              <p className="text-muted-foreground text-[13px]">{open.trade}</p>
            </div>
            <Select
              inline
              label="Owner"
              size="sm"
              options={owners}
              value={open.owner}
              onChange={e =>
                change({
                  owner: e.target.value,
                  events: log("New owner", `${open.owner} handed over to ${e.target.value}.`),
                })
              }
            />
            {open.stage < 4 && (
              <Button
                size="sm"
                onClick={() =>
                  change({
                    stage: open.stage + 1,
                    events: log(
                      `Moved to ${stages[open.stage + 1]}`,
                      `Was in ${stages[open.stage]}.`,
                    ),
                  })
                }
              >
                Move to {stages[open.stage + 1]}
              </Button>
            )}
          </header>

          <Steps
            className="mt-5 mb-6"
            steps={stages.map(label => ({ label }))}
            current={open.stage === 4 ? 5 : open.stage}
          />

          <div className="grid items-start gap-4 @2xl:grid-cols-[minmax(0,1fr)_17.5rem]">
            <div className="grid min-w-0 gap-4">
              <Panel
                look="tint"
                title="What changed this week"
                footer="Written by the account agent today at 07:00"
              >
                {open.week.length ? (
                  <ul className="space-y-2.5 text-[13px]">
                    {open.week.map(([text, from]) => {
                      const event = before.events[from];
                      return (
                        <li key={text} className="flex items-start gap-3">
                          <span className="flex-1 pt-0.5 text-pretty">{text}</span>
                          <Button
                            size="sm"
                            variant="secondary"
                            aria-pressed={source === event}
                            aria-label={`Show the source: ${event[0]}, ${day(event[1])}`}
                            onClick={() => {
                              setKind("All");
                              setSource(event);
                            }}
                          >
                            <PikaIcon icon={kinds[event[0]]} /> {day(event[1])}
                          </Button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-[13px] text-pretty">
                    Nothing. The last contact was {quiet(before)} days ago, and the next step is
                    with us. {open.tasks[0][0]}.
                  </p>
                )}
              </Panel>

              <Panel
                title="Timeline"
                action={
                  <Segmented
                    label="Kind of contact"
                    options={["All", "Mail", "Call", "Note"]}
                    value={kind}
                    onChange={setKind}
                  />
                }
              >
                <form
                  className="mb-4 flex gap-2"
                  onSubmit={e => {
                    e.preventDefault();
                    if (!draft.trim()) return;
                    change({ events: log("Note", draft.trim()) });
                    setDraft("");
                  }}
                >
                  <Input
                    aria-label="Write a note"
                    placeholder="Write a note for the team"
                    value={draft}
                    onChange={e => setDraft(e.target.value)}
                    className="flex-1"
                  />
                  <Button type="submit" variant="secondary" disabled={!draft.trim()}>
                    Add note
                  </Button>
                </form>
                <ol className="text-[13px]">
                  {open.events
                    .filter(e => kind === "All" || e[0] === kind)
                    .map(e => (
                      <li
                        key={open.events.length - open.events.indexOf(e)}
                        className={cn(
                          "group relative -mx-2 flex gap-3 rounded-lg p-2 transition-colors",
                          e === source && "bg-soft",
                        )}
                      >
                        <span
                          className="bg-border absolute top-9 -bottom-2 left-5.5 w-px group-last:hidden"
                          aria-hidden
                        />
                        <span className="bg-card shadow-raised text-muted-foreground relative grid size-7 shrink-0 place-items-center rounded-md">
                          <PikaIcon icon={kinds[e[0]]} size={14} aria-label={e[0]} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline gap-3">
                            <span className="truncate font-medium">{e[3]}</span>
                            <time className="text-muted-foreground font-figure ml-auto shrink-0 text-xs">
                              {day(e[1])}
                            </time>
                          </div>
                          <p className="text-pretty">{e[4]}</p>
                          <p className="text-muted-foreground text-xs">{e[2]}</p>
                        </div>
                      </li>
                    ))}
                </ol>
                {kind !== "All" && !open.events.some(e => e[0] === kind) && (
                  <p className="text-muted-foreground text-[13px]">None with this company yet.</p>
                )}
              </Panel>
            </div>

            <div className="grid min-w-0 gap-4">
              <Checklist
                label="Next"
                tasks={open.tasks.map(([label, hint]) => ({
                  id: label,
                  label,
                  hint,
                  done: done.includes(label),
                }))}
                onChange={tasks => {
                  const names = tasks.map(t => t.id);
                  const ticked = tasks.filter(t => t.done).map(t => t.id);
                  setDone([...done.filter(d => !names.includes(d)), ...ticked]);
                }}
              />
              <Panel
                title="Open offers"
                footer={
                  <>
                    Value
                    <span className="text-foreground font-figure ml-auto text-[13px] font-medium">
                      {money(worth(open))}
                    </span>
                  </>
                }
              >
                <ul className="-my-1.5 divide-y text-[13px]">
                  {open.offers.map(([label, amount, state]) => (
                    <li key={label} className="py-2.5">
                      <div className="text-pretty">{label}</div>
                      <div className="mt-1 flex items-center justify-between">
                        <Badge tone={state === "Agreed" ? "good" : "neutral"}>{state}</Badge>
                        <span className="font-figure">{money(amount)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel title="People">
                <ul className="space-y-3 text-[13px]">
                  {open.people.map(([who, job, ext]) => (
                    <li key={who} className="flex items-center gap-2.5">
                      <Avatar name={who} shape="circle" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{who}</div>
                        <div className="text-muted-foreground truncate text-xs">
                          {job}, ext. {ext}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        aria-label={`Log a call with ${who}`}
                        onClick={() =>
                          change({
                            events: [
                              ["Call", today, ME, `Called ${who}`, "Add what was said as a note."],
                              ...open.events,
                            ],
                          })
                        }
                      >
                        Log call
                      </Button>
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
          </div>
        </div>
      </article>
    </DashboardShell>
  );
}
