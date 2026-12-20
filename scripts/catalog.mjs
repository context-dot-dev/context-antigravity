// Exercise tools/list in memory against a trusted, built Context MCP checkout.
// The fixture credential never leaves this process. No tools are executed.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = new URL("../", import.meta.url);
const { context } = JSON.parse(readFileSync(new URL("mcp_config.json", root))).mcpServers;
assert.ok(process.argv[2], "Pass the path to a built Context MCP checkout");
const endpoint = new URL(context.serverUrl);
const fixture = "local-fixture";
const authorization = context.headers.Authorization.replace("${CONTEXT_API_KEY}", fixture);
assert.equal(authorization, "Bearer " + fixture);

for (const key of Object.keys(process.env)) {
  if (key.startsWith("CONTEXT_OAUTH_") || key === "CONTEXT_API_KEY") delete process.env[key];
}
process.env.MCP_URL = "http://localhost:3000";
process.env.CONTEXT_API_BASE = "https://api.example.invalid/v1";
const { default: server } = await import(pathToFileURL(resolve(process.argv[2], "dist/index.js")));
const response = await server.fetch(new Request(process.env.MCP_URL + endpoint.pathname + endpoint.search, {
  method: "POST",
  headers: { authorization, "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" })
}));
assert.equal(response.status, 200);
const body = await response.text();
const { result } = JSON.parse(body.startsWith("{") ? body : body.match(/^data: (.+)$/m)[1]);
const skills = new URL("skills/", root);
const guidance = readdirSync(skills, { withFileTypes: true }).filter(entry => entry.isDirectory())
  .map(entry => readFileSync(new URL(entry.name + "/SKILL.md", skills), "utf8")).join("\n");
const names = result.tools.map(tool => tool.name);
assert.equal(new Set(names).size, 18, "Review the tool catalog and update skill coverage");
for (const name of names) assert.ok(guidance.includes("`" + name + "`"), "Missing skill guidance for " + name);
assert.ok(result.tools.find(tool => tool.name === "interact").inputSchema.properties.profile_id);
console.log("Covered all tools:", names.join(", "));
