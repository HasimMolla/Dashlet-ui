# Dashlet UI

![Dashlet UI: the React library for dashboards](app/opengraph-image.png)

React components and finished screens for the software companies run on: SaaS dashboards, admin panels, CRM, ERP, and products with AI agents in them.

[Website](https://dashlet.hasimmolla.in) · [Components](https://dashlet.hasimmolla.in/components) · [Industries](https://dashlet.hasimmolla.in/industries) · [Playground](https://dashlet.hasimmolla.in/playground) · [Docs](https://dashlet.hasimmolla.in/docs)

## What you get

- **More than 130 components**: cards, charts, tables, controls, admin pages, and the frame around them. Charts are plain SVG, with no chart library behind them.
- **Parts for AI products**: an agent run, step by step, an approval card, a composer, a trace chart, and answers with a chart in place of a paragraph.
- **25 finished screens**: admin panel, CRM, ERP, SaaS, an AI screen to ask your data, and industries from banking to hospitals, warehouses and factories.
- **A playground** to design a whole dashboard, from the sidebar to the last card, and copy the page as code.
- **One theme**: 7 colours, 8 fonts, 4 corners, 11 card styles, light and dark.

## Install

You need React 19 and Tailwind CSS 4. Dashlet UI is not a package: a command copies the source into your project, and from then on it is yours to change.

```bash
npx shadcn@latest init
npx shadcn@latest add https://dashlet.hasimmolla.in/r/theme.json
npx shadcn@latest add https://dashlet.hasimmolla.in/r/area-chart.json
```

Swap `area-chart` for the name of any component or screen, for example `metric-rail`, `data-table` or `saas`.

## Build with an AI agent

Connect the MCP server and your agent can look up every component, its props and a working example, and put whole dashboards together.

```bash
claude mcp add --transport http dashlet https://dashlet.hasimmolla.in/mcp
```

The [guide](https://dashlet.hasimmolla.in/docs/mcp) has the same step for Codex, Cursor and VS Code.

The skill teaches an agent how to choose the right part and how a good dashboard is laid out. It works without a connection.

```bash
npx skills add HasimMolla/Nirmaan-ui
```

## Work on the library

You need Node 24 and pnpm.

```bash
pnpm install
pnpm dev
```

| Folder                  | What it holds                                                 |
| ----------------------- | ------------------------------------------------------------- |
| `components/dashlet`    | The components. This is what people install                   |
| `components/dashboards` | The finished screens                                          |
| `components/demos`      | One live example per component                                |
| `components/site`       | Things only the website uses, the playground included         |
| `config`                | Name and address of the site, and the list of all components  |
| `lib/registry.ts`       | Makes the install files and the documentation from the source |
| `lib/mcp.ts`            | The tools of the MCP server                                   |
| `skills/dashlet`        | The skill for coding agents                                   |

The address of the site is in `config/site.ts`. Set `SITE_URL` to change it for one build, such as a preview.

To add a component, see [contributing.md](contributing.md).

## From Nirmaan UI

Dashlet UI is the next version of Nirmaan UI. Old links and install addresses still lead to the matching component.

## Licence

[MIT](license.md)
