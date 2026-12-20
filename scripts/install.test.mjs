import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
for (const oauth of [false, true]) {
  for (const readOnly of [false, true]) {
    const flags = [oauth && "--oauth", readOnly && "--read-only"].filter(Boolean);
    test("isolated plugin lifecycle " + (flags.join(" ") || "with key prompt"), t => {
      const home = mkdtempSync(join(tmpdir(), "context-agy-test-"));
      t.after(() => rmSync(home, { recursive: true, force: true }));
      const env = { HOME: home, USERPROFILE: home, PATH: process.env.PATH, XDG_CONFIG_HOME: join(home, ".config") };
      const run = (file, ...args) => execFileSync(file, args, { cwd: root, env, encoding: "utf8" });
      const list = () => JSON.parse(run("agy", "plugin", "list", "--json"));
      assert.deepEqual(list(), []);
      run(process.execPath, "scripts/install.mjs", ...flags);
      const [plugin] = list();
      assert.equal(plugin.name, "context-dev");
      assert.equal(plugin.enabled, oauth);
      assert.equal(plugin.skills.length, 6);
      assert.deepEqual(plugin.rules, ["context-web.md"]);
      assert.deepEqual(plugin.mcpServers, ["context"]);
      const files = readdirSync(plugin.path);
      for (const excluded of [".git", ".github", "scripts", "examples", ".env"]) {
        assert.ok(!files.includes(excluded), excluded);
      }
      const read = file => readFileSync(join(plugin.path, file), "utf8");
      const server = JSON.parse(read("mcp_config.json")).mcpServers.context;
      const url = new URL(server.serverUrl);
      assert.equal(url.origin + url.pathname, "https://mcp.context.dev/mcp");
      assert.equal(url.searchParams.get("profile"), "full");
      assert.equal(url.searchParams.get("auth"), "required");
      assert.equal(url.searchParams.get("read_only"), readOnly ? "true" : null);
      assert.equal(server.headers?.Authorization, oauth ? undefined : "Bearer ${CONTEXT_API_KEY}");
      assert.equal(server.variables?.[0].name, oauth ? undefined : "CONTEXT_API_KEY");
      run("agy", "plugin", "uninstall", plugin.name);
      assert.deepEqual(list(), []);
    });
  }
}
