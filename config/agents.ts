import { site } from "@/config/site";

/** The address of the MCP server. In a browser it leads to the guide. */
export const mcp = `${site.url}/mcp`;
export const skill = `npx skills add ${site.repo.split("/").slice(-2).join("/")}`;

const json = (value: object) => JSON.stringify(value, null, 2);

/** How each coding tool connects to the MCP server. Checked against their documentation in December 2026. */
export const clients: {
  id: string;
  name: string;
  /** Where the code goes: a terminal, or this file. */
  file?: string;
  code: string;
  /** Opens the tool and adds the server there. */
  link?: string;
  note: string;
}[] = [
  {
    id: "claude",
    name: "Claude Code",
    code: `claude mcp add --transport http dashlet ${mcp}`,
    note: "Add --scope project to share it with everyone who works on the repository.",
  },
  {
    id: "codex",
    name: "Codex",
    code: `codex mcp add dashlet --url ${mcp}`,
    note: "It is saved in ~/.codex/config.toml and works in every project.",
  },
  {
    id: "cursor",
    name: "Cursor",
    file: ".cursor/mcp.json",
    code: json({ mcpServers: { dashlet: { url: mcp } } }),
    link: `cursor://anysphere.cursor-deeplink/mcp/install?name=dashlet&config=${encodeURIComponent(btoa(JSON.stringify({ url: mcp })))}`,
    note: "Put the file in your home folder to have it in every project.",
  },
  {
    id: "vscode",
    name: "VS Code",
    file: ".mcp.json",
    code: json({ mcpServers: { dashlet: { type: "http", url: mcp } } }),
    note: "Claude Code reads the same file, so a team that uses both needs it once.",
  },
];
