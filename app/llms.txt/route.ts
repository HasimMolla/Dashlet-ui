import { mcp, skill } from "@/config/agents";
import { catalog, dashboards, titleOf } from "@/config/catalog";
import { site } from "@/config/site";
import { aboutOf } from "@/lib/registry";

export const dynamic = "force-static";

/** The library in one text file, for tools that read the web. */
export const GET = () =>
  new Response(`# ${site.name}

> ${site.description}

React 19, Tailwind CSS 4, TypeScript. A command copies the source of a part into the project:

    npx shadcn@latest add ${site.url}/r/theme.json ${site.url}/r/area-chart.json

- MCP server with every part, its props and an example: ${mcp}
- Skill for coding agents: \`${skill}\`
- [Installation](${site.url}/docs)
- [Theming](${site.url}/docs/theming)
${catalog
  .map(
    g => `
## ${g.group}

${g.items.map(n => `- [${titleOf(n)}](${site.url}/docs/${n}): ${aboutOf(n)}`).join("\n")}
`,
  )
  .join("")}
## Finished screens

${dashboards.map(d => `- [${d.title}](${site.url}/industries/${d.slug}): ${d.about}`).join("\n")}
`);
