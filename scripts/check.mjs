import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const root = new URL("../", import.meta.url);
const read = path => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const report = JSON.parse(execFileSync("agy", ["plugin", "validate", "--strict", "--json", "."], { cwd: root }));
assert.equal(report.name, "context-dev");
for (const [key, count] of Object.entries({ skills: 6, rules: 1, mcpServers: 1, hooks: 0, agents: 0, sidecars: 0 })) {
  assert.equal(report.components[key], count, key);
}
const manifest = read("plugin.json");
assert.equal(manifest.suggestedPrompts.length, 3);
assert.ok(readFileSync(new URL(manifest.logo, root)).length);
const origin = "https://mcp.context.dev";
const resource = origin + "/mcp";
const serverUrl = resource + "?profile=full&auth=required";
const config = read("mcp_config.json");
const [variable] = config.mcpServers.context.variables;
assert.equal(variable.name, "CONTEXT_API_KEY");
assert.equal(variable.link, "https://context.dev/dashboard");
assert.deepEqual(config, { mcpServers: { context: {
  serverUrl, headers: { Authorization: "Bearer ${CONTEXT_API_KEY}" }, variables: [variable]
} } });
assert.deepEqual(read("examples/oauth.json"), { mcpServers: { context: { serverUrl } } });
console.log("Plugin layout and full-profile connections verified.");

if (process.argv.includes("--live")) {
  const get = async url => {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: "error" });
    assert.equal(response.status, 200, url);
    return response.json();
  };
  const metadata = origin + "/.well-known/oauth-protected-resource/mcp";
  const [card, protectedResource, issuer] = await Promise.all([
    get(origin + "/context-mcp.json"), get(metadata), get(origin + "/.well-known/oauth-authorization-server")
  ]);
  assert.match(card.version, /^2\./);
  assert.equal(protectedResource.resource, resource);
  assert.ok(protectedResource.authorization_servers.includes(origin));
  assert.equal(issuer.issuer, origin);
  assert.equal(issuer.registration_endpoint, origin + "/register");
  assert.ok(issuer.code_challenge_methods_supported.includes("S256"));
  const response = await fetch(serverUrl, {
    method: "POST", signal: AbortSignal.timeout(15000), redirect: "error",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {
      protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: manifest.name, version: manifest.version }
    } })
  });
  assert.equal(response.status, 401);
  const challenge = response.headers.get("www-authenticate") ?? "";
  assert.ok(challenge.includes('resource_metadata="' + metadata + '"'));
  assert.match(challenge, /\bscope="api\.read api\.write"/);
  console.log("MCP v2, OAuth discovery, PKCE and full-profile challenge verified.");
}
