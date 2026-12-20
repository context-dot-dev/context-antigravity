// Test a trusted, built MCP checkout in memory. Only discovery requests are sent.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

assert.ok(process.argv[2], "Pass the path to a built Context MCP checkout");
const root = new URL("../", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");
const entry = resolve(process.argv[2], "dist/index.js");
const { EncryptJWT } = await import(pathToFileURL(createRequire(entry).resolve("jose")));
const secret = randomBytes(32);
const origin = "http://localhost:3000";
const issuer = "https://issuer.example.invalid";
delete process.env.CONTEXT_API_KEY;
Object.assign(process.env, {
  MCP_URL: origin,
  CONTEXT_API_BASE: "https://api.example.invalid/v1",
  CONTEXT_OAUTH_ISSUER: issuer,
  CONTEXT_OAUTH_CLIENT_ID: "test-client",
  CONTEXT_OAUTH_CLIENT_SECRET: randomBytes(32).toString("hex"),
  CONTEXT_OAUTH_TOKEN_ENCRYPTION_KEY: secret.toString("base64url"),
  CONTEXT_OAUTH_PROXY_STATE_KEY: ""
});
const { default: server } = await import(pathToFileURL(entry));

async function catalog(oauth, readOnly) {
  const config = JSON.parse(read(oauth ? "examples/oauth.json" : "mcp_config.json")).mcpServers.context;
  const url = new URL(config.serverUrl);
  if (readOnly) url.searchParams.set("read_only", "true");
  const scope = readOnly ? "api.read" : "api.read api.write";
  const token = oauth ? await new EncryptJWT({ context_api_key: "local-fixture", scope })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuer(issuer).setAudience(origin + "/mcp").setSubject("fixture")
    .setIssuedAt().setExpirationTime("1m").encrypt(secret) : "local-fixture";
  const authorization = oauth ? "Bearer " + token : config.headers.Authorization.replace("${CONTEXT_API_KEY}", token);
  const request = () => new Request(origin + url.pathname + url.search, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" })
  });
  const challenge = await server.fetch(request());
  assert.equal(challenge.status, 401);
  assert.ok(challenge.headers.get("www-authenticate").includes(`scope="${scope}"`));
  const authenticated = request();
  authenticated.headers.set("Authorization", authorization);
  const response = await server.fetch(authenticated);
  assert.equal(response.status, 200);
  const body = await response.text();
  const { result } = JSON.parse(body.startsWith("{") ? body : body.match(/^data: (.+)$/m)[1]);
  return result.tools;
}

const skills = readdirSync(new URL("skills/", root), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => read(`skills/${entry.name}/SKILL.md`)).join("\n");
const docs = read("README.md");
const writes = new Set(["manage_batch", "manage_monitor", "retry_webhook", "feedback", "interact"]);
const full = await catalog(false, false);
assert.equal(new Set(full.map(tool => tool.name)).size, 18, "Review the expected MCP catalog");
for (const { name } of full) {
  assert.ok(skills.includes("`" + name + "`"), "Missing skill guidance for " + name);
  assert.ok(docs.includes("`" + name + "`"), "Missing README entry for " + name);
}

for (const oauth of [false, true]) {
  for (const readOnly of [false, true]) {
    const tools = oauth || readOnly ? await catalog(oauth, readOnly) : full;
    const expected = full.filter(({ name }) => !(oauth && name === "browser_profiles") && !(readOnly && writes.has(name)));
    assert.deepEqual(tools.map(t => t.name).sort(), expected.map(t => t.name).sort());
    for (const tool of tools) {
      assert.equal(tool.annotations.readOnlyHint, !writes.has(tool.name), tool.name);
      assert.equal(tool.inputSchema.type, "object");
      assert.ok(!("$schema" in tool.inputSchema), "Gemini rejects the JSON Schema dialect field");
      if (tool.name === "interact") assert.equal("profile_id" in tool.inputSchema.properties, !oauth);
    }
    console.log(oauth ? "OAuth" : "API key", readOnly ? "read-only" : "full", tools.length, "tools");
  }
}
