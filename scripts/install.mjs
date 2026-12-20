// agy copies the entire source directory, including hidden files. Stage only
// the files the plugin uses and keep authentication choices out of the checkout.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const flags = new Set(process.argv.slice(2));
for (const flag of flags) {
  if (!["--oauth", "--read-only"].includes(flag)) throw new Error("Usage: node scripts/install.mjs [--oauth] [--read-only]");
}
const root = new URL("../", import.meta.url);
const source = new URL(flags.has("--oauth") ? "examples/oauth.json" : "mcp_config.json", root);
const config = JSON.parse(readFileSync(source, "utf8"));
const server = config.mcpServers.context;
if (flags.has("--read-only")) {
  const url = new URL(server.serverUrl);
  url.searchParams.set("read_only", "true");
  server.serverUrl = url.href;
}

const stage = mkdtempSync(join(tmpdir(), "context-antigravity-"));
try {
  const files = ["plugin.json", "LICENSE", "README.md", "assets/logo.svg",
    "docs/assets/context-dev-antigravity.png", "rules/context-web.md"];
  for (const skill of readdirSync(new URL("skills/", root), { withFileTypes: true })) {
    if (skill.isDirectory()) files.push(`skills/${skill.name}/SKILL.md`);
  }
  for (const file of files) {
    mkdirSync(dirname(join(stage, file)), { recursive: true });
    copyFileSync(new URL(file, root), join(stage, file));
  }
  writeFileSync(join(stage, "mcp_config.json"), JSON.stringify(config, null, 2) + "\n");
  execFileSync("agy", ["plugin", "validate", "--strict", stage], { stdio: "inherit" });
  execFileSync("agy", ["plugin", "install", stage], { stdio: "inherit" });
} finally {
  rmSync(stage, { recursive: true, force: true });
}
