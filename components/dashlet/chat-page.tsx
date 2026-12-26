"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CalendarIcon,
  ChatIcon,
  CheckTickCircleIcon,
  ChevronDownIcon,
  CopyCopiedIcon,
  CopyIcon,
  DatabaseIcon,
  File02Icon,
  PaperclipVerticalIcon,
  PlusIcon,
  RefreshIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { Composer, type ContextItem } from "@/components/dashlet/composer";
import { Loader } from "@/components/dashlet/loader";
import { Menu } from "@/components/dashlet/menu";

export interface ChatAnswer {
  text: string;
  /** What the answer was read from. */
  sources?: { kind: ContextItem["kind"]; name: string; note: string }[];
  /** Questions that make sense next. */
  next?: string[];
  /** Written in advance. The answer carries a label that says so. */
  sample?: boolean;
}

export interface ChatMessage extends ChatAnswer {
  from: "you" | "assistant";
  /** What was attached to the question. */
  context?: ContextItem[];
  /** The answer was stopped half way, or did not arrive. */
  broken?: "stopped" | "failed";
}

export interface Conversation {
  id: string;
  title: string;
  /** When it was last used, as text. */
  when: string;
  messages: ChatMessage[];
}

export type ChatPhase = "thinking" | "searching" | "writing";

export interface ChatPageProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What the assistant is called. */
  assistant?: string;
  /** Newest first. */
  conversations?: Conversation[];
  /** Things people can attach to a question, besides files from their device. */
  attachments?: ContextItem[];
  /** Questions to start from in a new conversation. */
  suggestions?: string[];
  /**
   * Your model. Return the answer, call `phase` when the work moves on, and give up when `signal`
   * is aborted. Without it the page knows three prepared answers and says so.
   */
  onAsk?: (
    question: string,
    ask: { context: ContextItem[]; signal: AbortSignal; phase: (phase: ChatPhase) => void },
  ) => Promise<ChatAnswer>;
}

/* ---- sample: three prepared answers ---- */

const prepared: Record<string, ChatAnswer> = {
  "Which customers pay late?": {
    text: "Three customers paid more than ten days late this quarter.\n\nVolt Garage is the slowest: $6,320 arrived 41 days after the due date. Harbor Foods was 18 days late and Oakline Homes 12. Together that is $14,900 that came in too late.",
    sources: [
      { kind: "table", name: "Invoices", note: "214 rows, October to December" },
      { kind: "table", name: "Payments", note: "198 rows" },
    ],
    next: ["Write a reminder to Volt Garage"],
  },
  "Write a reminder to Volt Garage": {
    text: "Here is a draft. Nothing has been sent.\n\nHello Raj,\nyour last invoice reached us 41 days after the due date, and the December one over $2,180 is open until 14 January. Would a later payment day suit you better? I am happy to change it.\nKind regards",
    sources: [{ kind: "table", name: "Invoices", note: "6 rows for Volt Garage" }],
    next: ["Summarise last week"],
  },
  "Summarise last week": {
    text: "It was a good week with one open point.\n\n52 orders came in, 6 more than the week before, worth $38,400. Two deliveries were late because of the storm on Tuesday. The open point: the price list for January still waits for approval.",
    sources: [
      { kind: "table", name: "Orders", note: "52 rows, 14 to 20 December" },
      { kind: "file", name: "price-list-january.pdf", note: "Draft of 18 December" },
    ],
    next: ["Which customers pay late?"],
  },
};
const starters = Object.keys(prepared);
const saved: Conversation[] = [
  {
    id: "c2",
    title: "Which customers pay late?",
    when: "Today",
    messages: [
      { from: "you", text: starters[0] },
      { from: "assistant", sample: true, ...prepared[starters[0]] },
    ],
  },
  {
    id: "c1",
    title: "Summarise last week",
    when: "Monday",
    messages: [
      { from: "you", text: starters[2] },
      { from: "assistant", sample: true, ...prepared[starters[2]] },
    ],
  },
];
const things: ContextItem[] = [
  { id: "invoices", kind: "table", label: "Invoices", note: "2,418 rows" },
  { id: "orders", kind: "table", label: "Orders", note: "1,906 rows" },
  { id: "december", kind: "range", label: "1 to 25 December" },
];

/** Waits, and gives up as soon as someone presses Stop. */
const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((done, stop) => {
    if (signal.aborted) return stop(signal.reason);
    const end = setTimeout(done, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(end);
      stop(signal.reason);
    });
  });
const plain = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

const answerFromSamples: NonNullable<ChatPageProps["onAsk"]> = async (
  question,
  { signal, phase },
) => {
  await wait(900, signal);
  const known = starters.find(q => plain(q) === plain(question));
  if (!known)
    return {
      text: "I cannot answer that. This page is not connected to a model, so I only know a few prepared questions. Try one of these.",
      next: starters,
    };
  phase("searching");
  await wait(1300, signal);
  return { ...prepared[known], sample: true };
};

/* ---- the page ---- */

const icons = { table: DatabaseIcon, file: File02Icon, range: CalendarIcon };
const phases = [
  ["thinking", "Thinking"],
  ["searching", "Searching"],
  ["writing", "Writing"],
] as const;
const size = (bytes: number) =>
  bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1e6).toFixed(1)} MB`;

/** What the agent is doing right now, one step after the other. */
function Working({ phase }: { phase: ChatPhase }) {
  const at = phases.findIndex(p => p[0] === phase);
  return (
    <ol aria-label="Progress" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
      {phases.map(([id, label], i) => (
        <li
          key={id}
          aria-current={i === at ? "step" : undefined}
          className={cn(
            "flex items-center gap-1.5 transition-colors duration-200",
            i === at ? "text-primary-text font-medium" : "text-muted-foreground",
            i > at && "opacity-60",
          )}
        >
          {i < at ? (
            <PikaIcon icon={CheckTickCircleIcon} size={14} aria-label="Done:" />
          ) : i === at ? (
            <Loader className="size-3.5" label="Now:" />
          ) : (
            <span className="mx-1 size-1.5 rounded-full border border-current" aria-hidden />
          )}
          {label}
        </li>
      ))}
    </ol>
  );
}

function Answer({
  message,
  busy,
  onAsk,
  onAgain,
}: {
  message: ChatMessage;
  busy: boolean;
  onAsk: (question: string) => void;
  /** Only for the last answer. */
  onAgain?: () => void;
}) {
  const [copied, setCopied] = React.useState(false);
  const { text, sources = [], next = [], sample, broken } = message;
  return (
    <div className="space-y-3">
      {text && <p className="leading-relaxed text-pretty whitespace-pre-line">{text}</p>}
      {broken && (
        <p className="text-muted-foreground text-xs">
          {broken === "stopped" ? "You stopped this answer." : "The answer did not arrive."}
        </p>
      )}
      {sources.length > 0 && (
        <ul aria-label="Sources" className="flex flex-wrap gap-1.5">
          {sources.map(s => (
            <li
              key={s.name}
              className="bg-tray ring-foreground/6 flex min-w-0 items-center gap-2 rounded-md px-2.5 py-1.5 text-xs ring-1 ring-inset"
            >
              <PikaIcon
                icon={icons[s.kind]}
                size={14}
                className="text-muted-foreground shrink-0"
                aria-hidden
              />
              <span className="min-w-0">
                <span className="font-medium">{s.name}</span>{" "}
                <span className="text-muted-foreground">{s.note}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="-ml-2 flex flex-wrap items-center gap-1">
        {text && (
          <Button
            size="sm"
            variant="ghost"
            className="text-muted-foreground px-2"
            onClick={async () => {
              await navigator.clipboard.writeText(text);
              setCopied(true);
              setTimeout(() => setCopied(false), 1600);
            }}
          >
            <PikaIcon icon={copied ? CopyCopiedIcon : CopyIcon} aria-hidden />
            {copied ? "Copied" : "Copy"}
          </Button>
        )}
        {onAgain && (
          <Button
            size="sm"
            variant="ghost"
            className="text-muted-foreground px-2"
            disabled={busy}
            onClick={onAgain}
          >
            <PikaIcon icon={RefreshIcon} aria-hidden /> Ask again
          </Button>
        )}
        {sample && <Badge className="ml-1">Sample answer</Badge>}
      </div>
      {next.length > 0 && onAgain && (
        <div className="flex flex-wrap gap-1.5">
          {next.map(q => (
            <Button
              key={q}
              size="sm"
              variant="secondary"
              disabled={busy}
              onClick={() => onAsk(q)}
              className="h-auto min-h-7 py-1 text-left whitespace-normal"
            >
              {q}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

/** A conversation with an assistant: earlier chats, answers with their sources, what the agent is doing, and a field for questions and files. */
export function ChatPage({
  assistant = "Assistant",
  conversations = saved,
  attachments = things,
  suggestions = starters,
  onAsk = answerFromSamples,
  className,
  ...props
}: ChatPageProps) {
  const [chats, setChats] = React.useState(conversations);
  // No id is a new conversation. It joins the list with its first question.
  const [openId, setOpenId] = React.useState<string | undefined>(conversations[0]?.id);
  const [context, setContext] = React.useState<ContextItem[]>([]);
  const [run, setRun] = React.useState<{ chat: string; phase: ChatPhase; text: string }>();
  const stop = React.useRef<AbortController>(null);
  const log = React.useRef<HTMLDivElement>(null);
  const files = React.useRef<HTMLInputElement>(null);

  const chat = chats.find(c => c.id === openId);
  const messages = chat?.messages ?? [];
  const here = run?.chat === openId ? run : undefined;

  React.useEffect(() => () => stop.current?.abort(), []);
  React.useEffect(() => {
    const box = log.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [openId, messages.length, here?.phase, here?.text]);

  const add = (id: string, message: ChatMessage) =>
    setChats(list =>
      list.map(c => (c.id === id ? { ...c, messages: [...c.messages, message] } : c)),
    );

  const ask = async (text: string, attached = context) => {
    if (run) return;
    const id = chat?.id ?? `new-${chats.length + 1}`;
    const question: ChatMessage = { from: "you", text, context: attached };
    setChats(list => {
      const old = list.find(c => c.id === id);
      const now = { id, title: text, ...old, when: "Just now" };
      return [
        { ...now, messages: [...(old?.messages ?? []), question] },
        ...list.filter(c => c !== old),
      ];
    });
    setOpenId(id);
    setContext([]);

    const control = new AbortController();
    const { signal } = control;
    stop.current = control;
    const phase = (phase: ChatPhase, text = "") => {
      if (!signal.aborted) setRun({ chat: id, phase, text });
    };
    phase("thinking");
    let written = "";
    try {
      const answer = await onAsk(text, { context: attached, signal, phase: p => phase(p) });
      signal.throwIfAborted();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        for (const word of answer.text.split(/(?<=\s)/)) {
          written += word;
          phase("writing", written);
          await wait(28, signal);
        }
      add(id, { from: "assistant", ...answer });
    } catch {
      add(id, {
        from: "assistant",
        text: written.trim(),
        broken: signal.aborted ? "stopped" : "failed",
      });
    }
    setRun(undefined);
  };
  const again = () => {
    const last = messages.findLast(m => m.from === "you");
    if (last) ask(last.text, last.context);
  };

  return (
    <div className={cn("@container min-w-0 text-[13px]", className)} {...props}>
      <div className="grid h-[clamp(26rem,calc(100dvh-18rem),50rem)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-xl border @3xl:h-[clamp(30rem,calc(100dvh-11.5rem),50rem)] @3xl:grid-cols-[14.5rem_minmax(0,1fr)] @3xl:grid-rows-1">
        <div className="bg-tray flex items-center gap-2 border-b p-2 @3xl:hidden">
          <Menu
            className="min-w-0 shrink"
            panelClassName="w-72"
            button={
              <>
                <PikaIcon icon={ChatIcon} aria-hidden />
                <span className="truncate">{chat?.title ?? "New conversation"}</span>
                <PikaIcon icon={ChevronDownIcon} aria-hidden />
              </>
            }
            items={chats.map(c => ({
              label: c.title,
              hint: c.when,
              onSelect: () => setOpenId(c.id),
            }))}
          />
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="New conversation"
            className="ml-auto"
            onClick={() => setOpenId(undefined)}
          >
            <PikaIcon icon={PlusIcon} />
          </Button>
        </div>
        <nav
          aria-label="Conversations"
          className="bg-tray hidden min-h-0 flex-col gap-2 border-r p-2 @3xl:flex"
        >
          <Button variant="secondary" size="sm" onClick={() => setOpenId(undefined)}>
            <PikaIcon icon={PlusIcon} aria-hidden /> New conversation
          </Button>
          <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto">
            {chats.map(c => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-current={c.id === openId || undefined}
                  onClick={() => setOpenId(c.id)}
                  className="hover:bg-foreground/5 aria-[current]:bg-foreground/7 block w-full rounded-md px-2.5 py-2 text-left transition-colors focus-visible:-outline-offset-2"
                >
                  <span className="block truncate font-medium">{c.title}</span>
                  <span className="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-xs">
                    {run?.chat === c.id ? (
                      <>
                        <Loader className="size-3" /> Working
                      </>
                    ) : (
                      c.when
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <section aria-label={chat?.title ?? "New conversation"} className="flex min-h-0 flex-col">
          <div
            ref={log}
            role="log"
            aria-label="Messages"
            aria-busy={!!here}
            tabIndex={0}
            className="min-h-0 flex-1 overflow-y-auto px-4 py-6 focus-visible:-outline-offset-2"
          >
            <div className="mx-auto max-w-2xl space-y-7">
              {!messages.length && (
                <div className="pt-[12%] text-center">
                  <h3 className="text-lg font-medium tracking-tight">
                    What would you like to know?
                  </h3>
                  <p className="text-muted-foreground mt-1">
                    {assistant} reads your tables and files and shows its sources.
                  </p>
                </div>
              )}
              {messages.map((m, i) =>
                m.from === "you" ? (
                  <div
                    key={i}
                    className="ml-auto flex w-fit max-w-[85%] flex-col items-end gap-1.5"
                  >
                    <span className="sr-only">You:</span>
                    <p className="bg-muted rounded-xl rounded-br-xs px-3.5 py-2.5 leading-relaxed text-pretty whitespace-pre-line">
                      {m.text}
                    </p>
                    {!!m.context?.length && (
                      <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                        <PikaIcon icon={PaperclipVerticalIcon} size={12} aria-label="Attached:" />
                        {m.context.map(c => c.label).join(", ")}
                      </p>
                    )}
                  </div>
                ) : (
                  <div key={i}>
                    <span className="sr-only">{assistant}:</span>
                    <Answer
                      message={m}
                      busy={!!run}
                      onAsk={q => ask(q)}
                      onAgain={i === messages.length - 1 ? again : undefined}
                    />
                  </div>
                ),
              )}
              {here && (
                <div className="space-y-3">
                  <Working phase={here.phase} />
                  {here.text && (
                    <p
                      className="leading-relaxed text-pretty whitespace-pre-line"
                      aria-hidden // read aloud once, when it is complete
                    >
                      {here.text}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="px-4 pb-4">
            <Composer
              className="mx-auto max-w-2xl"
              label={`Message to ${assistant}`}
              placeholder="Ask about your work"
              suggestions={messages.length ? [] : suggestions}
              context={context}
              onRemove={id => setContext(context.filter(c => c.id !== id))}
              attach={[
                {
                  label: "File from this device",
                  icon: <PikaIcon icon={PaperclipVerticalIcon} />,
                  onSelect: () => files.current?.click(),
                },
                ...(attachments.length ? ["divider" as const] : []),
                ...attachments.map(c => ({
                  label: c.label,
                  hint: c.note,
                  icon: <PikaIcon icon={icons[c.kind]} />,
                  disabled: context.some(x => x.id === c.id),
                  onSelect: () => setContext([...context, c]),
                })),
              ]}
              busy={!!run}
              onSend={text => ask(text)}
              onStop={() => stop.current?.abort()}
            />
            <input
              ref={files}
              type="file"
              multiple
              hidden
              aria-label="Files to attach"
              onChange={e => {
                const added = [...(e.target.files ?? [])].map(f => ({
                  id: `${f.name}-${f.size}`,
                  kind: "file" as const,
                  label: f.name,
                  note: size(f.size),
                }));
                setContext(list => [...list, ...added.filter(a => !list.some(c => c.id === a.id))]);
                e.target.value = "";
              }}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
