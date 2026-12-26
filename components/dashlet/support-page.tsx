"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { ArrowLeftIcon, CheckTickCircleIcon, SearchBigIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";
import { Accordion } from "@/components/dashlet/accordion";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { Input } from "@/components/dashlet/input";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import { Select } from "@/components/dashlet/select";
import { Textarea } from "@/components/dashlet/textarea";
import { Thread, type Message } from "@/components/dashlet/thread";

export interface SupportTicket {
  /** The number people quote. */
  id: string;
  subject: string;
  topic: string;
  /** Who has to do something next. */
  state: "support" | "you" | "solved";
  /** When something last happened, as text. */
  updated: string;
  messages: Message[];
}

export interface SupportPageProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Who writes. */
  name?: string;
  /** Help articles. The search looks at the title and the text. */
  articles?: { title: string; text: string }[];
  /** Newest first. */
  tickets?: SupportTicket[];
  topics?: string[];
  /** The parts of your product and how they run. */
  services?: { name: string; status: Status; note: string }[];
  /** How long the first answer takes, as text. */
  answerTime?: string;
  onSend?: (ticket: SupportTicket) => void;
  onReply?: (id: string, text: string) => void;
  /** Called with true when a ticket is closed, and with false when it is opened again. */
  onSolved?: (id: string, solved: boolean) => void;
}

const help = [
  {
    title: "Invite people and choose their role",
    text: "Open the members of your workspace and choose Invite. You can type several addresses at once. An invitation is valid for 14 days and takes a seat when it is accepted.",
  },
  {
    title: "Change the plan or the number of seats",
    text: "Billing shows the new monthly sum before you confirm. A change starts right away, and the new price applies from your next payment.",
  },
  {
    title: "Export a report as a file",
    text: "Every table has an Export button that saves the rows you see as CSV. Filters stay in place, so narrow the table down first.",
  },
  {
    title: "Turn on two-step sign-in",
    text: "Go to your account, choose Set up beside Two-step sign-in and add the key to an authenticator app. Admins can require it for everyone.",
  },
  {
    title: "A payment was declined",
    text: "We try the card again after three days and again after seven. Your workspace keeps working during that time. Choose another way to pay under Billing.",
  },
  {
    title: "Get back into a locked account",
    text: "Ten wrong passwords lock an account for 30 minutes. An admin can unlock it sooner, or you can reset the password by email.",
  },
];
const running: { name: string; status: Status; note: string }[] = [
  { name: "App", status: "good", note: "Running" },
  { name: "API", status: "good", note: "Running" },
  { name: "Email delivery", status: "warn", note: "Up to 10 min late" },
  { name: "File storage", status: "good", note: "Running" },
];
const sample = (name: string): SupportTicket[] => [
  {
    id: "S-2048",
    subject: "Export leaves out the last day",
    topic: "Reports",
    state: "you",
    updated: "Today, 09:20",
    messages: [
      {
        from: name,
        mine: true,
        time: "Yesterday, 16:42",
        text: "The export for December stops at the 23rd, but the table on screen shows the 24th as well.",
      },
      {
        from: "Ines Duarte",
        time: "Today, 09:20",
        text: "Thank you for the example. Which time zone is set for your company? The export uses it to decide when a day ends.",
      },
    ],
  },
  {
    id: "S-2043",
    subject: "Two invoices for October",
    topic: "Billing",
    state: "support",
    updated: "Wednesday",
    messages: [
      {
        from: name,
        mine: true,
        time: "Wednesday, 11:05",
        text: "We received the October invoice twice, with the same number. Was it charged twice?",
      },
    ],
  },
  {
    id: "S-1997",
    subject: "New colleague cannot sign in",
    topic: "Account",
    state: "solved",
    updated: "9 December",
    messages: [
      {
        from: name,
        mine: true,
        time: "9 December, 10:12",
        text: "Bo Chen has accepted the invitation and still sees the sign-in page.",
      },
      {
        from: "Yusuf Demir",
        time: "9 December, 10:31",
        text: "The address had a typing error. I have sent the invitation to the right one, and Bo is in.",
      },
    ],
  },
];

const states = {
  support: { tone: "neutral", word: "With support" },
  you: { tone: "warn", word: "Needs your answer" },
  solved: { tone: "good", word: "Solved" },
} as const;

/** Help in one place: search the articles, write to support, follow your tickets and see whether everything runs. */
export function SupportPage({
  name = "Maya Osei",
  articles = help,
  tickets = sample(name),
  topics = ["Account", "Billing", "Reports", "Something else"],
  services = running,
  answerTime = "about 2 hours",
  onSend,
  onReply,
  onSolved,
  className,
  ...props
}: SupportPageProps) {
  const [query, setQuery] = React.useState("");
  const [all, setAll] = React.useState(tickets);
  const [openId, setOpenId] = React.useState<string>();
  const [draft, setDraft] = React.useState({ subject: "", topic: topics[0], text: "" });
  const [sent, setSent] = React.useState("");
  const [reply, setReply] = React.useState("");
  const subject = React.useRef<HTMLInputElement>(null);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = articles.filter(a =>
    words.every(w => `${a.title} ${a.text}`.toLowerCase().includes(w)),
  );
  const shown = words.length ? found : articles.slice(0, 3);
  // Where there is room for both, the first ticket is open beside the list.
  const ticket = all.find(t => t.id === openId) ?? all[0];
  const waiting = all.filter(t => t.state === "you").length;
  const trouble = services.filter(s => s.status !== "good").length;

  const change = (id: string, part: Partial<SupportTicket>) =>
    setAll(all.map(t => (t.id === id ? { ...t, updated: "Just now", ...part } : t)));
  const choose = (id?: string) => {
    setOpenId(id);
    setReply("");
  };

  return (
    <div className={cn("@container min-w-0 space-y-4 text-[13px]", className)} {...props}>
      <section aria-label="Help articles">
        <Input
          type="search"
          aria-label="Search the help articles"
          placeholder="Search the help articles"
          before={<PikaIcon icon={SearchBigIcon} />}
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="[&_input]:h-10"
        />
        <p role="status" className="text-muted-foreground px-1 pt-3 pb-2 text-xs">
          {words.length
            ? `${found.length} ${found.length === 1 ? "article" : "articles"} found`
            : "Often read"}
        </p>
        {shown.length ? (
          <Accordion
            key={query}
            items={shown.map(a => ({ title: a.title, content: a.text }))}
            className="[&_summary]:py-3 [&_summary]:text-[13px] [&_summary+div]:max-w-2xl [&_summary+div]:text-[13px]"
          />
        ) : (
          <div className="rounded-lg border px-4 py-6 text-center">
            <p className="text-muted-foreground mb-3">Nothing about “{query.trim()}” yet.</p>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setDraft({ ...draft, subject: query.trim() });
                subject.current?.focus();
              }}
            >
              Ask support instead
            </Button>
          </div>
        )}
      </section>

      <div className="grid items-start gap-4 pt-3 @4xl:grid-cols-[minmax(0,1fr)_19rem]">
        <Panel
          flush
          title="Your tickets"
          hint={waiting ? `${waiting} ${waiting === 1 ? "needs" : "need"} your answer` : undefined}
        >
          <div className="@container border-t">
            <div className="grid @2xl:grid-cols-[15rem_minmax(0,1fr)]">
              <ul
                className={cn("divide-y @2xl:border-r", openId && "@max-2xl:hidden")}
                aria-label="Tickets"
              >
                {all.map(t => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => choose(t.id)}
                      className={cn(
                        "hover:bg-muted/60 block w-full px-4 py-3 text-left transition-colors focus-visible:-outline-offset-2",
                        t === ticket && "@2xl:bg-foreground/5",
                      )}
                    >
                      <span className="block font-medium text-pretty">{t.subject}</span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Badge tone={states[t.state].tone}>{states[t.state].word}</Badge>
                        <span className="text-muted-foreground text-xs">{t.updated}</span>
                      </span>
                    </button>
                  </li>
                ))}
                {!all.length && (
                  <li className="text-muted-foreground px-4 py-8 text-center">No tickets yet.</li>
                )}
              </ul>
              {ticket && (
                <section
                  aria-label={ticket.subject}
                  className={cn("min-w-0 p-4", !openId && "@max-2xl:hidden")}
                >
                  <header className="flex items-start gap-2 pb-4">
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label="All tickets"
                      onClick={() => choose()}
                      className="@2xl:hidden"
                    >
                      <PikaIcon icon={ArrowLeftIcon} />
                    </Button>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-medium text-pretty">{ticket.subject}</h4>
                      <p className="text-muted-foreground mt-0.5 text-xs">
                        {ticket.id}, {ticket.topic}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const solved = ticket.state !== "solved";
                        change(ticket.id, { state: solved ? "solved" : "support" });
                        onSolved?.(ticket.id, solved);
                      }}
                    >
                      {ticket.state === "solved" ? "Open again" : "Mark as solved"}
                    </Button>
                  </header>
                  <Thread label={`Ticket ${ticket.id}`} messages={ticket.messages} />
                  {ticket.state !== "solved" && (
                    <form
                      className="mt-5 space-y-2"
                      onSubmit={e => {
                        e.preventDefault();
                        const text = reply.trim();
                        if (!text) return;
                        change(ticket.id, {
                          state: "support",
                          messages: [
                            ...ticket.messages,
                            { from: name, mine: true, time: "Just now", text },
                          ],
                        });
                        setReply("");
                        onReply?.(ticket.id, text);
                      }}
                    >
                      <Textarea
                        aria-label="Your answer"
                        placeholder="Write an answer"
                        rows={2}
                        value={reply}
                        onChange={e => setReply(e.target.value)}
                      />
                      <Button type="submit" size="sm" disabled={!reply.trim()}>
                        Send answer
                      </Button>
                    </form>
                  )}
                </section>
              )}
            </div>
          </div>
        </Panel>

        <div className="grid min-w-0 gap-4 @xl:grid-cols-2 @4xl:grid-cols-1">
          <Panel title="Write to support" hint={`Answers in ${answerTime}`}>
            <form
              className="space-y-3"
              onSubmit={e => {
                e.preventDefault();
                const last = Math.max(2048, ...all.map(t => Number(t.id.replace(/\D/g, ""))));
                const made: SupportTicket = {
                  id: `S-${last + 1}`,
                  subject: draft.subject.trim(),
                  topic: draft.topic,
                  state: "support",
                  updated: "Just now",
                  messages: [{ from: name, mine: true, time: "Just now", text: draft.text.trim() }],
                };
                setAll([made, ...all]);
                choose(made.id);
                setSent(made.id);
                setDraft({ subject: "", topic: topics[0], text: "" });
                onSend?.(made);
              }}
            >
              <Input
                ref={subject}
                label="Subject"
                required
                pattern=".*\S.*"
                value={draft.subject}
                onChange={e => setDraft({ ...draft, subject: e.target.value })}
              />
              <Select
                label="Topic"
                options={topics}
                value={draft.topic}
                onChange={e => setDraft({ ...draft, topic: e.target.value })}
                className="w-full"
              />
              <Textarea
                label="What happened?"
                hint="What did you do, and what did you expect?"
                required
                value={draft.text}
                onChange={e => setDraft({ ...draft, text: e.target.value })}
              />
              <Button type="submit" className="w-full" disabled={!draft.text.trim()}>
                Send to support
              </Button>
              <p role="status" className="text-xs empty:hidden">
                {sent && (
                  <span className="text-good-text flex items-center gap-1.5">
                    <PikaIcon icon={CheckTickCircleIcon} size={14} aria-hidden />
                    Sent as {sent}. You find it under your tickets.
                  </span>
                )}
              </p>
            </form>
          </Panel>
          <Panel
            title="System status"
            hint={trouble ? `${trouble} of ${services.length} slow` : "All running"}
          >
            <ul className="-my-1.5 divide-y">
              {services.map(s => (
                <li key={s.name} className="flex items-center justify-between gap-3 py-2">
                  {s.name}
                  <Lamp status={s.status} className="text-xs">
                    {s.note}
                  </Lamp>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
