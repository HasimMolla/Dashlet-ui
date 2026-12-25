---
name: dashlet
description: Build dashboards, admin panels, CRM and ERP screens, analytics pages and AI agent consoles in React with Dashlet UI. Use it when someone asks for a dashboard, a chart, a KPI card, a data table, a sidebar layout, usage or billing pages, or wants an existing dashboard to look better.
---

# Dashlet UI

A React library for dashboards. Parts are copied into the project as source files, so there is no
package to import from. Needs React 19 and Tailwind CSS 4.

## Steps

1. Look at the project first: is there a `components.json`, a theme, a `components/dashlet` folder,
   and where does the data come from? Reuse what is there.
2. Without `components.json` run `npx shadcn@latest init`. For the look of the library run
   `npx shadcn@latest add https://dashlet.hasimmolla.in/r/theme.json`. Skip the theme when the
   project has colours of its own.
3. Decide what the screen is for. Write down the one question it answers and the three to five
   things a person does there. Every card has to serve one of them.
4. Pick parts from the table below and read their props in `references/`. Never guess a prop.
5. Add them: `npx shadcn@latest add https://dashlet.hasimmolla.in/r/<name>.json`. Several addresses
   can follow each other. What a part needs comes along.
6. Put everything in `<DashboardShell>` and connect the real data. No sample numbers stay behind.
7. Check it: 390 and 1440 pixels wide, light and dark, by keyboard, with no data, while loading.

With the Dashlet MCP server connected, `build_dashboard` does steps 4 to 6 as a draft and returns a
link where the person can change it by hand.

## Which part

| Question                      | Part                                                               |
| ----------------------------- | ------------------------------------------------------------------ |
| How much is it now?           | `stat-card`, several in a row that switch a chart: `metric-rail`   |
| Are we on track?              | `goal-card`, `bullet-chart`, limits: `quota-card`                  |
| How does it change over time? | `area-chart`, several series: `line-chart`, by period: `bar-chart` |
| Which one is biggest?         | `bar-list`, `leaderboard`, `rank-chart`                            |
| What is it made of?           | `segment-bar`, `breakdown-card`, up to five shares: `donut-chart`  |
| Where do people leave?        | `funnel-chart`, `sankey-chart`, by month: `cohort-table`           |
| When is it busy?              | `heatmap`, `calendar-heatmap`                                      |
| Is it healthy?                | `uptime-strip`, `incident-card`, `log-table`, `lamp`               |
| Which rows need work?         | `data-table`, by stage: `board`, amounts: `statement-table`        |
| What did an agent do?         | `agent-run`, `trace-chart`, before it acts: `approval-card`        |
| Where do I ask?               | `composer`, answers with sources: `answer-card`                    |
| Who may do what?              | `member-table`, `permission-table`, `key-list`                     |

Files in `references/`: one per group, with every part, its props and types.

## Rules for a good dashboard

- The most important figure is at the top left, and larger than the rest. One screen, one question.
- Three to five figures in the first row. Below them one large chart, then details.
- Every figure says what it is compared with: `delta` together with `compare`.
- One accent colour. Green, amber and red only for meaning, always with a sign or a word.
- Never two vertical axes in one chart. Two measures are two charts.
- Categories in a legend keep their colour when a filter changes.
- Numbers are formatted with `money`, `compact` and `percent` from `@/lib/dashlet`, dates with
  `Intl.DateTimeFormat`.
- Rows of a grid add up to twelve columns. Use `gap-(--gap)` so that the spacing follows the shell.
- Empty, loading and failed states are part of the work: `empty-state`, `skeleton`, `alert`.
- An action that cannot be undone asks first, and says what will happen in the words of the person.

## The frame

```tsx
<DashboardShell
  layout="sidebar" // or "rail" for icons only, "top" for a bar
  side="left"
  navLook="card" // "line", "tint", "dark", "solid"
  mark="key" // "soft", "bar"
  spacing="normal" // "tight", "roomy"
  brand={<>Harbor CRM</>}
  nav={[
    { items: [{ label: "Pipeline", icon: <PikaIcon icon={GridDashboard02Icon} />, active: true }] },
  ]}
  account={<Account name="Asha Rao" detail="Sales lead" />}
  title="Pipeline"
  actions={<Button>New deal</Button>}
>
  <div className="grid gap-(--gap) @5xl:grid-cols-12">…</div>
</DashboardShell>
```

## The look

Attributes on `<html>`, or on one element for only that area: `data-color` (blue, violet, teal,
green, orange, rose, ink), `data-corner` (square, small, soft, round), `data-cards` (line, tray,
tint, bare, dashed, dotted, corner, ticket, folder, paper, cell), `data-font`, and the class `dark`.
For a brand colour set `--primary` and `--chart-1`.
