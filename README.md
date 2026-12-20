# [![Context.dev for Antigravity](docs/assets/context-dev-antigravity.png)](https://context.dev)

Search the web, read pages, extract structured data and monitor changes from Google Antigravity. The plugin connects directly to the hosted [Context.dev MCP server](https://docs.context.dev/install-mcp). It includes six skills, one routing rule and three starter prompts.

[Install](#install) · [Skills and tools](#skills-and-tools) · [OAuth](#use-oauth-instead) · [Validation](#validation)

## Install

With Node.js 22+, [GitHub CLI](https://cli.github.com/) signed in and [Antigravity CLI](https://antigravity.google/docs/plugins/) on your PATH, run

```sh
gh repo clone context-dot-dev/context-antigravity
cd context-antigravity
node scripts/install.mjs
```

The installer validates a clean copy and runs `agy plugin install` on it. Git history, local environment files and development scripts stay out of the installed plugin. No API key is needed at install time.

1. Open **Plugins → Installed → Context.dev** in the app or **/plugin → Installed** in the CLI.
2. Enable the plugin and enter a private [Context.dev API key](https://context.dev/dashboard) in the configuration dialog. Antigravity keeps the plugin disabled until configuration is complete.
3. Start a new conversation. Try **“Use Context.dev to find the current Node.js LTS releases and cite the official schedule.”**

For a project-only installation, place a copy of the plugin under `.agents/plugins/context-dev/` in the workspace instead. Use one installation method at a time.

## Skills and tools

Ask in plain language or invoke a skill directly. The default connection requests all 18 MCP tools. Actual access depends on your key permissions and plan.

| Skill | Example request | MCP tools |
| --- | --- | --- |
| `/context-research` | Check the migration guide for the version in my lockfile and cite breaking changes. | `search`, `map`, `crawl`, `answer`, `enrich` |
| `/context-extract` | Compare these two pricing pages in a CSV with source URLs. | `scrape` |
| `/context-brand` | Find Linear’s logo and turn its palette into CSS variables. | `brand` |
| `/context-jobs` | Check my last batch and explain why its webhook failed. | `batch`, `manage_batch`, `monitor`, `manage_monitor`, `webhooks`, `retry_webhook` |
| `/context-browser` | Show me the saved sign-ins and propose steps for reading a dashboard. | `browser_profiles`, `interact` |
| `/context-support` | Check recent API errors and draft a support report for review. | `usage`, `logs`, `feedback` |

### Permissions and costs

The full profile supports actions that can change a website, start recurring jobs or send data to another service. The plugin instructs the agent to obtain approval before changes. Use restricted keys and Antigravity tool permissions to enforce access boundaries. Requests can consume credits. Review the scope of crawls, batch jobs and schedules before approval.

Only enter credentials in the configuration dialog. Keep secrets out of chat, repository files, URLs and feedback. The hosted server receives tool arguments, including queries and page URLs. The plugin runs no local hooks, sidecars or background processes.

### Use OAuth instead

For browser sign-in, use this command instead of the default install command. It leaves the checkout unchanged.

```sh
node scripts/install.mjs --oauth
```

Select **Sign in** under the installed plugin. The full OAuth connection requests read and write access. With both scopes it offers 17 tools. The server reserves `browser_profiles` and the `profile_id` option of `interact` for private API keys.

Add `--read-only` to either install command to exclude the five write tools. For example, `node scripts/install.mjs --oauth --read-only` requests only read access. Read requests can still consume credits.

## Validation

From an unmodified checkout with Node.js 22+ and Antigravity CLI, run

```sh
agy plugin validate --strict .
node scripts/check.mjs
node --test scripts/install.test.mjs
node scripts/check.mjs --live
```

The installation tests use temporary profiles to verify API-key and OAuth setup in both full and read-only modes. They require no credentials. The live check verifies public discovery metadata and the OAuth challenge without a credential or a billable tool call. To compare the skills with the actual tool list, supply a trusted, built [Context MCP checkout](https://github.com/context-dot-dev/mcp) with dependencies installed.

```sh
node scripts/catalog.mjs ../mcp
```

The catalog test uses an in-memory server with temporary API-key and OAuth credentials. It checks tool names, write restrictions, saved-profile access and Gemini schema compatibility across the four configurations.

| Authentication | Full | Read-only |
| --- | ---: | ---: |
| Private API key | 18 | 13 |
| OAuth | 17 | 12 |

For an authenticated smoke test, check the tool list in Antigravity and ask for the title of https://example.org/ with `scrape`. Expect “Example Domain”. If tools are missing, check the selected profile, key permissions and sign-in, then start a fresh session.

[MIT license](LICENSE)
