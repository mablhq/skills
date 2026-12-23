# mabl for AI coding agents

**Independent verification for agentic development using the world's most advanced testing harness.** mabl closes the loop between application change and verified behavior — authoring, orchestrating, executing, and maintaining automated test suites, analyzing failures, and generating reporting, all with the auditable evidence that business-critical applications require.

This repo is the home of the **mabl MCP server** documentation and of mabl's **agent skills**, packaged together as one plugin (named `mabl`) for Claude Code, Cursor, GitHub Copilot, OpenAI Codex, Devin, and Google Antigravity, as a Gemini CLI extension, and as standalone skills installable with the GitHub CLI. One install per client gets you both the skills and the MCP server — so your coding agent can create, run, and debug mabl end-to-end tests without leaving your editor or terminal.

Trusted by industry leaders like Microsoft, JetBlue, and Priceline.

## Why mabl in your coding agent?

- **Quickly achieve reliable, independent coverage.** mabl builds automated end-to-end tests in minutes — an independent verification layer that validates the quality of your apps. As your app evolves, your tests evolve with it, dramatically reducing test maintenance.
- **Instant failure root cause analysis.** mabl reports exactly why your test failed and what to do about it. Evidence-rich failure summaries with screenshots, DOM snapshots, network activity, and performance logs give full traceability.
- **Move fast with unlimited parallelization.** mabl runs your tests in parallel across all major browsers in the cloud with zero operational overhead.
- **Effortlessly extend into agentic workflows.** mabl is your independent quality teammate directly in your coding environment, bringing a rich, semantic understanding of your coverage needs to your developer's fingertips.

## What's included

### Skills

| Skill | What it does |
|-------|--------------|
| [`mabl-init`](skills/mabl-init/SKILL.md) | One-time project setup: records your workspace, apps, environments, and credentials in agent memory. |
| [`mabl-test-authoring`](skills/mabl-test-authoring/SKILL.md) | Plan a test in plain language, generate it in the mabl cloud, and check it against what you asked for. |
| [`mabl-test-coverage-design`](skills/mabl-test-coverage-design/SKILL.md) | Explore a feature like a user and author a suite of self-isolating tests, each checked against the ask. |
| [`mabl-test-edit`](skills/mabl-test-edit/SKILL.md) | Change an existing test through the cheapest lane that works, confirming before it writes to the default branch. |
| [`mabl-version-compare`](skills/mabl-version-compare/SKILL.md) | Say what changed between two versions of a test or flow, separating real changes from reorganization. |
| [`mabl-test-edit-verify`](skills/mabl-test-edit-verify/SKILL.md) | Certify an edit against its intent and the prior version instead of trusting one green run; never edits or merges. |
| [`mabl-debug`](skills/mabl-debug/SKILL.md) | Triage a failed run from its artifacts, then reproduce and verify the fix step by step in a live Chrome. |
| [`mabl-test-impact`](skills/mabl-test-impact/SKILL.md) | Find, screen, and run the existing tests a code change reaches, and report the gaps; never starts a plan run itself. |
| [`mabl-playwright-export`](skills/mabl-playwright-export/SKILL.md) | Move a mabl browser test into your Playwright project, fitted to its config and run locally until it passes. |

### MCP servers

Installing the plugin configures three MCP servers:

| Server | Type | Purpose |
|--------|------|---------|
| `mabl` | Hosted (`https://mcp.mabl.com/mcp`) | Structured tools for your workspace: failure analysis with root-cause inference, test details, applications, environments, credentials, and more. |
| `chrome-for-mabl` | Local (`npx chrome-devtools-mcp@1.17.0`) | Attaches to the Chrome instance that `mabl agent debug session` launches, so the agent can see and drive the live browser while reproducing a failure. |
| `chrome-devtools` | Local (`npx chrome-devtools-mcp@1.17.0`) | Drives its own real Chrome instance so the agent can explore an app while designing test coverage — not attached to a debug session. |

The hosted `mabl` server is a managed remote service — there is nothing to self-host. The two `chrome-*` servers run locally via `npx`; see [SECURITY.md](SECURITY.md) for what that means. On Antigravity the hosted server authenticates with a workspace API key instead of OAuth — see [Antigravity](#antigravity).

## Prerequisites

1. A [mabl account](https://www.mabl.com/trial-registration) (free trial available).
2. The mabl CLI, authenticated:

   ```bash
   npm install -g @mablhq/mabl-cli@2.158.17
   mabl auth login --auto
   ```

   If the CLI is missing or too old, the skills detect that and install or upgrade it for you — but you still need to run `mabl auth login --auto` once.

3. Node.js 20+ (the local MCP servers run via `npx`).

## Install

Pick your client. Each command below installs the skills **and** configures the MCP servers in one step.

> **Already added the mabl MCP server by hand?** A server you added yourself takes precedence over the plugin's server of the same name. If you previously ran `claude mcp add mabl` (or the equivalent in your client), your entry wins and the plugin's `mabl` server does not load — the plugin's other servers are unaffected, since their names don't clash. Run `claude mcp remove mabl` if you'd rather the plugin manage it.

### Claude Code

```
/plugin marketplace add mablhq/mabl-for-agents
/plugin install mabl@mabl
```

<details>
<summary>Manual setup — MCP server only, no skills</summary>

```bash
claude mcp add --transport http mabl https://mcp.mabl.com/mcp
```

Manage it with `claude mcp list`, `claude mcp get mabl`, and `claude mcp remove mabl`.
</details>

### Cursor

The repo is also a Cursor plugin (`.cursor-plugin/`). It installs through a Cursor team marketplace:

1. An admin opens **Dashboard → Settings → Plugins**, and under **Team Marketplaces** clicks **Add Marketplace → Import from Repo**.
2. Enter the repo URL: `https://github.com/mablhq/mabl-for-agents`
3. Developers then install `mabl` from the **Customize** panel in the Cursor sidebar.

<details>
<summary>Manual setup — MCP server only, no skills</summary>

Add to `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (per project):

```json
{
  "mcpServers": {
    "mabl": {
      "type": "http",
      "url": "https://mcp.mabl.com/mcp"
    }
  }
}
```
</details>

### GitHub Copilot in VS Code

The repo is also a native VS Code agent plugin (root `plugin.json`). Install it straight from source:

1. Open the Command Palette (`⌘⇧P` / `Ctrl+Shift+P`).
2. Run **Chat: Install Plugin From Source**.
3. Enter the repo URL: `https://github.com/mablhq/mabl-for-agents`
4. Trust the plugin when prompted.

To roll it out across a team, add the repo as a marketplace in your `chat.plugins.marketplaces` setting (or a workspace `.github/copilot/settings.json`) and enable `mabl`.

<details>
<summary>Manual setup — MCP server only, no skills</summary>

1. Use `⌘⇧P` to search for `MCP: Add Server`.
2. Select **HTTP**, paste `https://mcp.mabl.com/mcp`, and use `mabl` as the server ID.

Or add it directly to `.vscode/mcp.json` — note VS Code uses `servers`, not `mcpServers`:

```json
{
  "servers": {
    "mabl": {
      "type": "http",
      "url": "https://mcp.mabl.com/mcp"
    }
  }
}
```
</details>

### OpenAI Codex

mabl is in the Codex plugin directory: open `/plugins` in Codex and install `mabl`. The directory allows one MCP server per plugin, so that version connects only the hosted `mabl` server, and it can trail this repo's latest release. `mabl-test-coverage-design` and `mabl-debug`'s local replay also need the two local Chrome servers. To get all three servers, install from this repo instead:

```bash
codex plugin marketplace add mablhq/mabl-for-agents
codex plugin add mabl@mabl
```

The hosted `mabl` server uses OAuth — Codex prompts you to authorize it on first use. Confirm with `codex plugin list` and `codex mcp list`.

<details>
<summary>Manual setup — MCP server only, no skills</summary>

```bash
codex mcp add mabl --url https://mcp.mabl.com/mcp
```
</details>

### Devin

The repo is also a Devin plugin (`.devin-plugin/`). In Devin for Terminal:

```bash
devin plugins install mablhq/mabl-for-agents
```

Or in the Devin web app:

1. Open **Customize → Plugins → Add plugin → From repository**.
2. Enter `mablhq/mabl-for-agents`.
3. Choose personal or organization scope.

The hosted `mabl` server uses OAuth — Devin prompts you to authorize it on first use.

### Gemini CLI

This repo doubles as a [Gemini CLI extension](https://geminicli.com/docs/extensions), so it installs in one command — no JSON to edit:

```bash
gemini extensions install https://github.com/mablhq/mabl-for-agents
```

Then authenticate by running `gemini` and executing `/mcp auth mabl`. Verify with `gemini extensions list`; uninstall with `gemini extensions uninstall mabl`.

The extension ships the skills, the hosted `mabl` MCP server, and a `GEMINI.md` with tool-usage guidance. The two local `chrome-*` servers are not included — add them by hand from the JSON below if you want the debugging and coverage-design skills to drive a browser.

### Antigravity

The repo is also an [Antigravity plugin](https://antigravity.google/docs/plugins) (`.antigravity-plugin/`). Install it with the Antigravity CLI, then enable it:

```bash
agy plugin install https://github.com/mablhq/mabl-for-agents
agy plugin enable mabl
```

Enabling prompts for a mabl [API key](https://help.mabl.com/hc/en-us/articles/17776006239764) — use an "Editor" key so every tool works. Antigravity's browser sign-in for remote MCP servers does not currently complete against the hosted `mabl` server, so on this surface the plugin authenticates with that key instead of OAuth. The key scopes the server to the workspace it was created in; to work in another workspace, create a key there and update the variable. Confirm with `agy plugin list`.

### Claude Desktop

Add a custom connector with the URL `https://mcp.mabl.com/mcp`. Claude Desktop does not support plugins, so this is the MCP server only.

### Other editors

Any client that supports Streamable HTTP can connect to the hosted server directly:

```json
{
  "mcpServers": {
    "mabl": {
      "type": "http",
      "url": "https://mcp.mabl.com/mcp"
    }
  }
}
```

Clients that require SSE can use `https://mcp.mabl.com/sse` instead.

<details>
<summary>Skills without a plugin — <code>gh skill install</code></summary>

For agents with no plugin system, install the skills directly with the GitHub CLI:

```bash
gh skill install mablhq/mabl-for-agents mabl-init
gh skill install mablhq/mabl-for-agents mabl-test-authoring
gh skill install mablhq/mabl-for-agents mabl-test-coverage-design
gh skill install mablhq/mabl-for-agents mabl-test-edit
gh skill install mablhq/mabl-for-agents mabl-test-edit-verify
gh skill install mablhq/mabl-for-agents mabl-version-compare
gh skill install mablhq/mabl-for-agents mabl-debug
gh skill install mablhq/mabl-for-agents mabl-test-impact
gh skill install mablhq/mabl-for-agents mabl-playwright-export
```

`gh skill install` installs skills only, so add the MCP servers your skills need — `mabl-debug` uses the hosted `mabl` server plus `chrome-for-mabl`, `mabl-test-coverage-design` uses only `chrome-devtools`, `mabl-test-authoring` needs no MCP server at all, and every other skill uses the hosted `mabl` server:

```json
{
  "mcpServers": {
    "chrome-for-mabl": {
      "command": "npx",
      "args": ["-y", "chrome-devtools-mcp@1.17.0", "--browserUrl", "http://127.0.0.1:9222"]
    },
    "chrome-devtools": {
      "command": "npx",
      "args": ["-y", "chrome-devtools-mcp@1.17.0"]
    },
    "mabl": {
      "type": "http",
      "url": "https://mcp.mabl.com/mcp"
    }
  }
}
```

The mabl CLI no longer bundles these skills; this repo is their only source.
</details>

## Authentication

The hosted `mabl` server uses standard MCP OAuth. The first time your client connects it opens a browser to sign in with your mabl identity and authorize access; after that your client caches the token and reconnects automatically — there are no API keys to copy or manage. The server acts as the signed-in user, with exactly that account's access.

Antigravity is the exception: its sign-in flow for remote MCP servers does not currently complete against the hosted server, so the Antigravity plugin asks for a workspace [API key](https://help.mabl.com/hc/en-us/articles/48563261741204) when enabled and sends it as an `x-api-key` header. Access is then scoped to that key's workspace.

See [docs/authentication.md](docs/authentication.md) for the full flow and troubleshooting.

## Tools

The canonical, always-current tool reference is the [mabl help center article](https://help.mabl.com/hc/en-us/articles/47047431915284), regenerated from the live server on every release. [docs/TOOLS.md](docs/TOOLS.md) summarizes the high-level tool areas. You can also call `tools/list` from any connected client to see exactly what the server exposes.

The server is also listed on the official [MCP Registry](https://registry.modelcontextprotocol.io) as `com.mabl/mcp`.

## Quick tour

Once installed, just talk to your agent:

> "Create a mabl test for the checkout flow on https://staging.shop.example.com — add an item to the cart, check out as a guest, and verify the confirmation number appears."

The agent plans the test conversationally with mabl, then generates it in the cloud while you keep working.

> "mabl test run abc123-jr failed in CI. Find out why and fix it."

The agent pulls the step trace, inspects screenshots, DOM, network, and console artifacts from the failed run, maps the failure back to your code, and — when needed — replays the test step by step in a real local Chrome to verify the fix.

> "Why is this test flaky? It passes on retry."

The agent uses mabl's failure analysis and run artifacts to decide whether it's a test bug (missing wait, stale selector) or an app regression, and tells you who owns the fix — with evidence.

## Live mabl view (Claude Code)

In Claude Code, the plugin also adds a live view of the mabl work your agent does. Each test authoring session, cloud run, plan run, deployment, debug session, test impact analysis (including one a CI job posted on a pull request), and branch gets its own tab, updated while it runs. So does a deployment, plan run, or test run your agent only looks up. `/mabl` lists them all, and a band above the prompt counts what is still running. Most buttons open a result in your browser, or put the next command (debug a test run or edit its test, run an impacted test in the cloud, author a test for a coverage gap) in your prompt for you to send. Two act right away: **Re-run** on a passed or failed test run, and **Send** on an authoring session's question. Lists of test runs have **All**, **Failed**, and **Passed** filters. In `/config`, **Show mabl results in side panel** adds the live step list of each test authoring session.

What runs in the background: while an item is running, and once after your agent looks one up, the plugin checks it every few seconds through the `mabl` MCP server, without a permission prompt for those reads. For authoring and debug sessions your agent started with the `mabl` CLI, it re-runs that CLI to check them. **Re-run** starts a new cloud test run, which counts toward your cloud usage, with no confirmation. The plugin keeps the last 50 items (names, ids, links, branches) in Claude Code's plugin storage on your machine, across sessions and projects, and lists them under **Recent**. There is no separate switch: disabling the plugin with `/plugin` turns this off, along with its skills and the mabl MCP server.

Exactly what the live view does on its own, without the model asking:

- **What it reads from the conversation.** It watches your agent's `Bash` calls and `mabl` MCP tool calls, with their output, to recognize mabl items (ids, names, links, statuses). It reads nothing else from the conversation. After Claude Code compacts the conversation, it adds one note listing the items it is tracking, so your agent keeps track of them too.
- **Hooks.** `tool.call`: after your agent's `Bash` or `mabl` MCP call finishes, it reads the result as above; it never blocks, changes, or reruns the call. `command.run`: it answers only `/mabl`. `session.compact` and `prompt.submit`: after a compaction, it adds that one note before your next prompt; it doesn't read or change your prompt.
- **MCP tools it calls itself**, all on the `mabl` server: `get_mabl_test_run`, `get_mabl_plan_run`, `get_mabl_deployment_status`, `get_agent_session`, `get_mabl_flow_steps`, `get_mabl_branch_merge_status`, and `list_mabl_applications` to check items. It also calls `rerun_mabl_test` when you click **Re-run**, and `send_agent_message` when you click **Send**. These send item ids, and for **Send** the answer you typed, to mabl at `https://mcp.mabl.com/mcp`. Nothing is sent anywhere else.
- **Programs it runs.** The mabl CLI your agent used, either `mabl` or `npx @mablhq/mabl-cli@<exact version>`, only as `agent authoring status --session-id <id>` and `agent debug session list-steps <id> -o json`. To open a mabl link in your browser it runs `open` (macOS), `xdg-open` (Linux), or `rundll32 url.dll,FileProtocolHandler` (Windows), and only for `https://` links on `mabl.com`.
- **Files it reads.** `~/.mabl/debug/<session id>/session.json`, which the mabl CLI writes for a debug session. It reads the `HOME` or `USERPROFILE` environment variable to find it.

## Learn more

- [mabl](https://www.mabl.com) — product overview
- [mabl docs](https://help.mabl.com) — documentation and guides
- [mabl CLI](https://www.npmjs.com/package/@mablhq/mabl-cli) — command line interface
- [Support](https://help.mabl.com) — help center
- [Privacy policy](https://www.mabl.com/privacy) — how mabl handles your data

## Contributing

Pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) — it
covers the two things that decide whether a change can merge: what makes
something [a skill](docs/what-is-a-skill.md), and [when a change bumps the
version](docs/branching.md).

## Security

Report vulnerabilities privately to <security@mabl.com>. See [SECURITY.md](SECURITY.md) — it also covers what the plugin runs locally on your machine.

---

© mabl Inc. Licensed under the [MIT License](LICENSE).
