import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";

const root = new URL("..", import.meta.url).href;
registerHooks({
  resolve: (name, context, next) =>
    next(
      name.startsWith("@/")
        ? `${root}${name.slice(2)}${name.endsWith(".json") ? "" : ".ts"}`
        : name === "next/server"
          ? "next/server.js"
          : name,
      context,
    ),
});
const { GET, POST } = await import("../app/mcp/route.ts");
const { clean, fromLink } = await import("../lib/playground.ts");
const { iconNames } = await import("../components/site/playground/icons.ts");

const url = "http://localhost:3000/mcp";
const send = async (body: object, headers: Record<string, string> = {}) => {
  const r = await POST(new Request(url, { method: "POST", headers, body: JSON.stringify(body) }));
  const text = await r.text();
  return { status: r.status, body: text ? JSON.parse(text) : null };
};
const old = (method: string, params: object = {}) =>
  send({ jsonrpc: "2.0", id: 1, method, params }, { "mcp-protocol-version": "2025-11-25" });
const modern = (method: string, params: object = {}, headers: Record<string, string> = {}) =>
  send(
    {
      jsonrpc: "2.0",
      id: 1,
      method,
      params: {
        ...params,
        _meta: {
          "io.modelcontextprotocol/protocolVersion": "2026-07-28",
          "io.modelcontextprotocol/clientCapabilities": {},
        },
      },
    },
    { "mcp-protocol-version": "2026-07-28", "mcp-method": method, ...headers },
  );
const use = async (name: string, input: object = {}) => {
  const { body } = await old("tools/call", { name, arguments: input });
  return { text: body.result.content[0].text as string, wrong: body.result.isError as boolean };
};

test("older clients: hello, list, call", async () => {
  const hello = await send({
    jsonrpc: "2.0",
    id: 0,
    method: "initialize",
    params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "x" } },
  });
  assert.equal(hello.body.result.protocolVersion, "2025-06-18");
  assert.ok(hello.body.result.capabilities.tools);
  assert.equal((await send({ jsonrpc: "2.0", method: "notifications/initialized" })).status, 202);
  const { body } = await old("tools/list");
  assert.equal(body.result.tools.length, 5);
  assert.ok(!("resultType" in body.result));
  for (const t of body.result.tools) assert.equal(t.inputSchema.type, "object", t.name);
  assert.equal((await old("nope")).body.error.code, -32601);
  assert.equal((await old("tools/call", { name: "constructor" })).body.error.code, -32602);
});

test("newer clients: discovery, headers, versions", async () => {
  const found = await modern("server/discover");
  assert.equal(found.body.result.resultType, "complete");
  assert.ok(found.body.result.supportedVersions.includes("2026-07-28"));
  const name = "list_parts";
  const ok = await modern("tools/call", { name }, { "mcp-name": name });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.result.resultType, "complete");
  const mixed = await modern("tools/call", { name }, { "mcp-name": "get_part" });
  assert.deepEqual([mixed.status, mixed.body.error.code], [400, -32020]);
  assert.equal((await modern("nope")).status, 404);
  const future = await send(
    { jsonrpc: "2.0", id: 1, method: "x" },
    { "mcp-protocol-version": "3" },
  );
  assert.deepEqual([future.status, future.body.error.code], [400, -32022]);
});

test("rubbish and strangers are turned away", async () => {
  const post = (body: string, headers = {}) =>
    POST(new Request(url, { method: "POST", headers, body }));
  assert.equal((await post("{")).status, 400);
  assert.equal((await post("[]")).status, 400);
  assert.equal((await post("null")).status, 400);
  assert.equal((await post(`"${"a".repeat(400_000)}"`)).status, 413);
  assert.equal((await post("{}", { origin: "https://evil.example" })).status, 403);
  assert.equal((await post("{}", { origin: "null" })).status, 403);
  const page = GET(new Request(url, { headers: { accept: "text/html" } }));
  assert.equal(new URL(page.headers.get("location")!).pathname, "/docs/mcp");
  assert.equal(GET(new Request(url)).status, 405);
});

test("the tools answer with things that exist", async () => {
  const hit = await use("list_parts", { search: "where do customers leave the funnel" });
  assert.match(hit.text.split("\n")[0], /funnel-chart/);
  assert.ok((await use("list_parts", { search: "zzz" })).wrong);
  assert.match((await use("get_part", { name: "stat-card" })).text, /"names"/);
  const part = await use("get_part", { names: ["stat-card", "nope"] });
  assert.match(part.text, /r\/stat-card\.json/);
  assert.match(part.text, /import \{ StatCard \}/);
  assert.match(part.text, /Not found: nope/);
  assert.match((await use("get_theme")).text, /data-corner/);
  assert.match((await use("list_cards", { kinds: ["funnel-chart"] })).text, /"props"/);

  const built = await use("build_dashboard", {
    dashboard: {
      name: "Harbor CRM",
      title: "Pipeline",
      layout: "top",
      corner: "nope",
      pages: [{ label: "Deals", icon: "HomeSimpleIcon" }],
      tiles: [{ kind: "stat-card", w: 3, props: { label: "Open deals", value: "42", colour: 1 } }],
    },
  });
  assert.ok(!built.wrong);
  assert.match(built.text, /corner: "nope" was not used/);
  assert.match(built.text, /colour is not known/);
  const code = built.text.match(/\/r\/play\/([\w-]+)\.json/)![1];
  assert.equal(clean(await fromLink(code), iconNames)!.tiles[0].props.label, "Open deals");
  assert.ok((await use("build_dashboard", { dashboard: { tiles: [{ kind: "x" }] } })).wrong);
  assert.ok(existsSync("config/parts.json"));
});
