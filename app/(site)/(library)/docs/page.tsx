import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { AreaChart } from "@/components/dashlet/area-chart";
import { buttonStyles } from "@/components/dashlet/button";
import { Panel } from "@/components/dashlet/panel";
import { StatCard } from "@/components/dashlet/stat-card";
import { Code } from "@/components/site/code";
import { Command } from "@/components/site/command";
import { ConnectTabs } from "@/components/site/connect-tabs";
import { CopyButton } from "@/components/site/copy-button";
import { DocPage, DocSection, Go, Step, Steps } from "@/components/site/docs/page";
import { Switcher } from "@/components/site/docs/switcher";
import { Window } from "@/components/site/window";

export const metadata: Metadata = {
  title: "Installation",
  description: `Add ${site.name} to a React project: by command, with a coding agent or from the playground.`,
};

const months = [
  { month: "Jan", users: 412 },
  { month: "Feb", users: 438 },
  { month: "Mar", users: 521 },
  { month: "Apr", users: 560 },
  { month: "May", users: 648 },
  { month: "Jun", users: 713 },
];
const example = `import { AreaChart } from "@/components/dashlet/area-chart";
import { Panel } from "@/components/dashlet/panel";
import { StatCard } from "@/components/dashlet/stat-card";

const months = [
  { month: "Jan", users: 412 },
  { month: "Feb", users: 438 },
  { month: "Mar", users: 521 },
  { month: "Apr", users: 560 },
  { month: "May", users: 648 },
  { month: "Jun", users: 713 },
];

export default function Page() {
  return (
    <main className="grid gap-3 p-4">
      <StatCard label="Active users" value="713" delta={10} trend={months.map(m => m.users)} />
      <Panel title="Active users" hint="Per month">
        <AreaChart
          label="Active users per month"
          data={months}
          x="month"
          series={[{ key: "users", label: "Active users" }]}
        />
      </Panel>
    </main>
  );
}`;

const prompts = [
  "Build an admin page for our members with Dashlet: search, roles, invite. Our data is in lib/members.ts.",
  "Which Dashlet chart shows best where customers leave our sign-up? Add it to the overview page.",
  "Make our dashboard look like Dashlet: sidebar on the left, green, small corners. Keep all data as it is.",
];

const renamed = [
  ["Card", "panel", "Panel"],
  ["GitHub star button", "github-button", "GitHubButton"],
  ["Modal, modal view", "modal", "Modal"],
  ["Sidebar", "dashboard-shell", "DashboardShell"],
  ["Skeletons", "skeleton", "Skeleton"],
  ["Loading button", "button", "Button with loading"],
];

const mono = "text-foreground font-mono text-[12.5px]";

const byCommand = (
  <Steps>
    <Step
      title="Prepare the project"
      about="You need React 19 and Tailwind CSS 4. The shadcn command does the copying, so set it up once. Next.js, Vite and every other framework it supports will do."
    >
      <Command run="init" />
    </Step>
    <Step
      title="Add the theme"
      about="Colours, corners, card styles and dark mode, written into your own CSS file. Skip this step to keep the colours you have."
    >
      <Command add={`${site.url}/r/theme.json`} />
    </Step>
    <Step
      title="Add a part or a whole screen"
      about={
        <>
          Pick from the <Go href="/components">components</Go> or the{" "}
          <Go href="/industries">industry dashboards</Go>. Whatever it needs comes along.
        </>
      }
    >
      <Command add={`${site.url}/r/stat-card.json ${site.url}/r/area-chart.json`} />
    </Step>
    <Step title="Use it" about="Import it like any other file of your project.">
      <Switcher
        label="Example"
        items={[
          { label: "Code", content: <Code>{example}</Code> },
          {
            label: "Result",
            content: (
              <Window address="localhost:3000">
                <div className="bg-background grid gap-3 p-4">
                  <StatCard
                    label="Active users"
                    value="713"
                    delta={10}
                    trend={months.map(m => m.users)}
                  />
                  <Panel title="Active users" hint="Per month">
                    <AreaChart
                      label="Active users per month"
                      data={months}
                      x="month"
                      series={[{ key: "users", label: "Active users" }]}
                    />
                  </Panel>
                </div>
              </Window>
            ),
          },
        ]}
      />
    </Step>
  </Steps>
);

const withAgent = (
  <Steps>
    <Step
      title="Connect the MCP server"
      about="Your agent can then look up every part with its props and examples, and build whole screens."
    >
      <ConnectTabs />
    </Step>
    <Step
      title="Ask for what you need"
      about="Say who the screen is for and where the data is. These work as they are:"
    >
      <ul className="bg-tray ring-foreground/6 space-y-1.5 rounded-xl p-1.5 ring-1 ring-inset">
        {prompts.map(p => (
          <li
            key={p}
            className="bg-card shadow-raised flex items-center gap-3 rounded-lg py-2 pr-1.5 pl-3.5 text-[13.5px] leading-relaxed"
          >
            <span className="flex-1">{p}</span>
            <CopyButton text={p} label="Copy this request" />
          </li>
        ))}
      </ul>
    </Step>
    <Step
      title="Finish it by hand"
      about={
        <>
          The agent can hand you a link to the playground, where you move and change things
          yourself. More about this on the page of the <Go href="/docs/mcp">MCP server</Go>.
        </>
      }
    />
  </Steps>
);

const fromPlayground = (
  <Steps>
    <Step
      title="Put a screen together"
      about="Choose the layout, the sidebar and the cards, drag parts onto the page and type in your own names and numbers."
    >
      <Link href="/playground" className={buttonStyles({ size: "sm" })}>
        Open the playground
      </Link>
    </Step>
    <Step
      title="Copy the command"
      about="Press Get the code. The whole design travels inside the address of the command, so nothing is stored on our side and you need no account."
    />
    <Step
      title="Run it in your project"
      about="You get one file with your screen, and the parts it uses. Replace the sample numbers at the top of the file with your data."
    />
  </Steps>
);

export default function Installation() {
  return (
    <DocPage
      crumbs={[["Components", "/components"], ["Installation"]]}
      title="Installation"
      about={`${site.name} is copied into your project as source files. There is no package to keep up to date, and every file is yours to change.`}
      toc={[
        ["start", "Start"],
        ["fonts", "Fonts"],
        ["short", "Shorter commands"],
        ["update", "Updates"],
        ["nirmaan", "From Nirmaan UI"],
      ]}
    >
      <DocSection id="start" title="Choose your way" className="mt-9">
        <Switcher
          label="How to start"
          items={[
            { label: "By command", content: byCommand },
            { label: "With a coding agent", content: withAgent },
            { label: "From the playground", content: fromPlayground },
          ]}
        />
      </DocSection>

      <DocSection
        id="fonts"
        title="Fonts"
        about="The parts use the fonts of your project. To get the pair you see on this site, load it and pass the names on. In Next.js:"
      >
        <Code>{`import { Funnel_Display, Funnel_Sans } from "next/font/google";

const body = Funnel_Sans({ subsets: ["latin"], variable: "--font-funnel-sans" });
const title = Funnel_Display({ subsets: ["latin"], variable: "--font-funnel-display" });

<html className={\`\${body.variable} \${title.variable}\`}>`}</Code>
        <p className="text-muted-foreground mt-4 text-sm">
          The other pairs are on the page about <Go href="/docs/theming#fonts">theming</Go>.
        </p>
      </DocSection>

      <DocSection
        id="short"
        title="Shorter commands"
        about={
          <>
            Add this to <code className={mono}>components.json</code>, and{" "}
            <code className={mono}>npx shadcn@latest add @dashlet/gauge</code> is enough.
          </>
        }
      >
        <Code lang="json">{`{
  "registries": {
    "@dashlet": "${site.url}/r/{name}.json"
  }
}`}</Code>
      </DocSection>

      <DocSection
        id="update"
        title="Updates"
        about="Nothing changes in your project until you ask for it. To get the newest version of a part, run its command again. It asks before it replaces a file, so commit your work first and compare the two."
      >
        {null}
      </DocSection>

      <DocSection
        id="nirmaan"
        title="From Nirmaan UI"
        about={`${site.name} is the next version of Nirmaan UI. Old links and install addresses still work. The parts were redrawn, so check your props when you update. These have a new name:`}
      >
        <div className="bg-tray ring-foreground/6 rounded-xl p-1.5 ring-1 ring-inset">
          <table className="bg-card shadow-raised w-full rounded-lg text-left text-[13px]">
            <thead>
              <tr className="text-muted-foreground border-b text-xs">
                <th className="px-3.5 py-2 font-medium">Nirmaan UI</th>
                <th className="px-3.5 py-2 font-medium">{site.name}</th>
              </tr>
            </thead>
            <tbody>
              {renamed.map(([old, slug, now]) => (
                <tr key={old} className="border-b last:border-0">
                  <td className="px-3.5 py-2.5">{old}</td>
                  <td className="px-3.5 py-2.5">
                    <Go href={`/docs/${slug}`}>{now}</Go>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DocSection>
    </DocPage>
  );
}
