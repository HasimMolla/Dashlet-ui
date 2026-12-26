import type { Metadata } from "next";
import Link from "next/link";
import { skill } from "@/config/agents";
import { site } from "@/config/site";
import { tools } from "@/lib/mcp";
import { buttonStyles } from "@/components/dashlet/button";
import { ConnectTabs } from "@/components/site/connect-tabs";
import { CopyButton } from "@/components/site/copy-button";
import { DocPage, DocSection, Go, Step, Steps } from "@/components/site/docs/page";

export const metadata: Metadata = {
  title: "MCP server",
  description: `Connect Claude Code, Codex, Cursor or VS Code to ${site.name}, and ask for dashboards in plain words.`,
};

const asks = [
  [
    "A new screen",
    "Build an overview for our support team with Dashlet: open tickets, first reply time, who is overloaded. Show me the link first.",
  ],
  [
    "A better chart",
    "The revenue chart on /reports is hard to read. Find a Dashlet part that shows the same data better and replace it.",
  ],
  [
    "An agent console",
    "We have agents that answer invoices. Make a page with Dashlet where a person sees each run, its cost, and approves payments.",
  ],
  [
    "Our own look",
    "Set up the Dashlet theme with our brand colour #0B6E4F, small corners and the sidebar on the left.",
  ],
];
const row = "bg-card rounded-lg shadow-raised";
const tray = "bg-tray ring-foreground/6 rounded-xl p-1.5 ring-1 ring-inset";

export default function Mcp() {
  return (
    <DocPage
      crumbs={[["Components", "/components"], ["MCP server"]]}
      title="MCP server"
      about="It gives your coding agent the parts, their props and working examples, and lets it build a whole screen that you can open and change. It is free, and there is no account and no key."
      actions={
        <Link href="/skill" className={buttonStyles({ variant: "secondary" })}>
          Agent skill
        </Link>
      }
      toc={[
        ["connect", "Connect"],
        ["ask", "What to ask"],
        ["how", "How it works"],
        ["tools", "Tools"],
        ["privacy", "What it sees"],
      ]}
    >
      <DocSection id="connect" title="Connect" className="mt-9">
        <ConnectTabs />
      </DocSection>

      <DocSection
        id="ask"
        title="What to ask"
        about="Say who the screen is for, what they do there and where the data is."
      >
        <ul className={`${tray} space-y-1.5`}>
          {asks.map(([title, text]) => (
            <li key={title} className={`${row} flex items-start gap-3 py-3 pr-1.5 pl-4`}>
              <div className="min-w-0 flex-1 text-[13.5px] leading-relaxed">
                <h3 className="font-medium">{title}</h3>
                <p className="text-muted-foreground max-w-[64ch]">{text}</p>
              </div>
              <CopyButton text={text} label={`Copy: ${title}`} />
            </li>
          ))}
        </ul>
      </DocSection>

      <DocSection id="how" title="How it works">
        <Steps>
          <Step
            title="The agent drafts"
            about="It picks cards, fills them with your words and calls build_dashboard. The answer is a link, a command and the code."
          />
          <Step
            title="You finish it"
            about="The link opens the draft in the playground. Move cards, change the sidebar, the colour or a number. The address keeps every change."
          />
          <Step
            title="One command brings it back"
            about="Copy the command from the playground, or send the link to the agent. The screen arrives in your project with every part it uses, ready for real data."
          />
        </Steps>
      </DocSection>

      <DocSection id="tools" title="Tools">
        <dl className={`${tray} space-y-1.5`}>
          {Object.entries(tools).map(([name, t]) => (
            <div
              key={name}
              className={`${row} grid gap-x-6 gap-y-1 px-4 py-3 sm:grid-cols-[10rem_minmax(0,1fr)]`}
            >
              <dt className="font-mono text-[12.5px] font-medium">{name}</dt>
              <dd className="text-muted-foreground text-[13.5px] leading-relaxed text-pretty">
                {t.description}
              </dd>
            </div>
          ))}
        </dl>
      </DocSection>

      <DocSection
        id="privacy"
        title="What it sees"
        about={
          <>
            Only what the agent sends with a question: a few search words, names of parts, or the
            description of a screen. It cannot read your files, stores nothing and changes nothing.
            A playground link holds the whole screen in its address, so share it only with people
            who may see what is on it.
          </>
        }
      >
        <p className="text-muted-foreground max-w-[64ch] text-[15px] leading-relaxed">
          If your company does not allow MCP servers, use the <Go href="/skill">agent skill</Go>. It
          is a folder of text files in your repository.
        </p>
        <div className={`${tray} mt-4 flex items-center gap-2 pl-4`}>
          <code className="min-w-0 flex-1 overflow-x-auto font-mono text-[12.5px] whitespace-nowrap">
            {skill}
          </code>
          <CopyButton text={skill} label="Copy the command" />
        </div>
      </DocSection>
    </DocPage>
  );
}
