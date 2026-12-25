import { NextResponse } from "next/server";
import { site } from "@/config/site";
import { Hint, instructions, tools } from "@/lib/mcp";

/* The MCP server: one address, no session, one JSON answer per request. It speaks the
   protocol of July 2026 and the three versions before it, which start with "initialize".
   ponytail: no rate limit in the code. It only reads what is in memory, so the limits of the
   host are enough. Count requests per address here if that changes. */

const modern = "2026-07-28";
const legacy = ["2025-11-25", "2025-06-18", "2025-03-26"];
const LIMIT = 300_000;
const meta = "io.modelcontextprotocol/";
const server = { name: "dashlet", title: site.name, version: "1.0.0", websiteUrl: site.url };

interface Message {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: { [key: string]: unknown; _meta?: Record<string, unknown> };
}

const fail = (status: number, code: number, message: string, id: Message["id"], data?: object) =>
  NextResponse.json(
    { jsonrpc: "2.0", ...(id != null && { id }), error: { code, message, ...(data && { data }) } },
    { status },
  );

/** Pages of other sites may not talk to it. Programs send no origin. */
const welcome = (request: Request) => {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  if (!URL.canParse(origin)) return false;
  const { host, hostname } = new URL(origin);
  return host === new URL(request.url).host || ["localhost", "127.0.0.1"].includes(hostname);
};

const toolList = Object.entries(tools).map(([name, t]) => ({
  name,
  title: t.title,
  description: t.description,
  inputSchema: {
    type: "object",
    properties: t.properties,
    ...(t.required && { required: t.required }),
  },
  annotations: { readOnlyHint: true, openWorldHint: false },
}));

async function call(params: Message["params"]) {
  const text = async () => {
    const input = params?.arguments;
    return tools[params!.name as string].run(
      input && typeof input === "object" ? (input as Record<string, unknown>) : {},
    );
  };
  try {
    return { content: [{ type: "text", text: await text() }], isError: false };
  } catch (e) {
    if (!(e instanceof Hint)) console.error(e);
    const message = e instanceof Hint ? e.message : "This did not work. Check the input.";
    return { content: [{ type: "text", text: message }], isError: true };
  }
}

export async function POST(request: Request) {
  if (!welcome(request)) return fail(403, -32600, "This origin may not use the server.", null);
  const body = await request.text();
  if (body.length > LIMIT) return fail(413, -32600, "The request is too large.", null);
  let message: Message;
  try {
    message = JSON.parse(body);
  } catch {
    return fail(400, -32700, "The body is not JSON.", null);
  }
  const { id, method, params } = message ?? {};
  if (message?.jsonrpc !== "2.0" || typeof method !== "string")
    return fail(400, -32600, "The body is not a JSON-RPC message.", null);
  if (id == null) return new Response(null, { status: 202 });

  const header = (name: string) => request.headers.get(name);
  const asked = params?._meta?.[`${meta}protocolVersion`] ?? header("mcp-protocol-version");
  if (asked && asked !== modern && !legacy.includes(asked as string))
    return fail(400, -32022, "Unsupported protocol version", id, {
      supported: [modern, ...legacy],
      requested: asked,
    });
  const isModern = asked === modern;
  if (isModern) {
    const expected = {
      "MCP-Protocol-Version": params?._meta?.[`${meta}protocolVersion`],
      "Mcp-Method": method,
      ...(method === "tools/call" && { "Mcp-Name": params?.name }),
    };
    for (const [name, value] of Object.entries(expected))
      if (header(name) !== value)
        return fail(400, -32020, `Header mismatch: ${name} does not match the body`, id);
  }

  const reply = (result: object, keep = false) =>
    NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: {
        ...(isModern && { resultType: "complete" }),
        ...result,
        ...(isModern && keep && { ttlMs: 3_600_000, cacheScope: "public" }),
      },
    });

  if (method === "initialize" && !isModern) {
    const wanted = params?.protocolVersion as string;
    return reply({
      protocolVersion: legacy.includes(wanted) ? wanted : legacy[0],
      capabilities: { tools: {} },
      serverInfo: server,
      instructions,
    });
  }
  if (method === "ping" && !isModern) return reply({});
  if (method === "server/discover")
    return reply(
      {
        supportedVersions: [modern, ...legacy],
        capabilities: { tools: {} },
        _meta: { [`${meta}serverInfo`]: server },
        instructions,
      },
      true,
    );
  if (method === "tools/list") return reply({ tools: toolList }, true);
  if (method === "tools/call") {
    const name = params?.name;
    if (typeof name !== "string" || !Object.hasOwn(tools, name))
      return fail(isModern ? 400 : 200, -32602, `Unknown tool: ${String(name)}`, id);
    return reply(await call(params));
  }
  return fail(isModern ? 404 : 200, -32601, `Method not found: ${method}`, id);
}

/** People who open the address in a browser get the guide. */
export const GET = (request: Request) =>
  request.headers.get("accept")?.includes("text/html")
    ? NextResponse.redirect(new URL("/docs/mcp", request.url))
    : new Response("Send MCP messages with POST.", { status: 405, headers: { Allow: "POST" } });
