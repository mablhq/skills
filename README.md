# mabl for AI coding agents

**Independent verification for agentic development using the world's most advanced testing harness.** mabl closes the loop between application change and verified behavior — authoring, orchestrating, executing, and maintaining automated test suites, analyzing failures, and generating reporting, all with the auditable evidence that business-critical applications require.

This repo packages mabl's agent skills as a **Claude Code plugin**, a **Cursor plugin**, a **GitHub Copilot plugin**, an **OpenAI Codex plugin**, a **Devin plugin**, and a **Google Antigravity plugin** (all named `mabl`), and as **agent skills** installable with the GitHub CLI — so your coding agent can create, run, and debug mabl end-to-end tests without leaving your editor or terminal.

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
| [`mabl-init`](plugins/mabl/skills/mabl-init/SKILL.md) | One-time project setup: records your workspace, apps, environments, and credentials in agent memory. |
| [`mabl-test-authoring`](plugins/mabl/skills/mabl-test-authoring/SKILL.md) | Plan a test in plain language, generate it in the mabl cloud, and check it against what you asked for. |
| [`mabl-test-coverage-design`](plugins/mabl/skills/mabl-test-coverage-design/SKILL.md) | Describe a feature or change, reuse its test impact analysis, have the mabl exploration agent explore it on your machine or in the cloud, and author a suite of self-isolating tests from its report, each checked against the ask. |
| [`mabl-test-edit`](plugins/mabl/skills/mabl-test-edit/SKILL.md) | Change an existing test through the cheapest lane that works, confirming before it writes to the default branch. |
| [`mabl-version-compare`](plugins/mabl/skills/mabl-version-compare/SKILL.md) | Say what changed between two versions of a test or flow, separating real changes from reorganization. |
| [`mabl-test-edit-verify`](plugins/mabl/skills/mabl-test-edit-verify/SKILL.md) | Certify an edit against its intent and the prior version instead of trusting one green run; never edits or merges. |
| [`mabl-debug`](plugins/mabl/skills/mabl-debug/SKILL.md) | Triage a failed run from its artifacts, then reproduce and verify the fix step by step in a live Chrome. |
| [`mabl-test-impact`](plugins/mabl/skills/mabl-test-impact/SKILL.md) | Find, screen, and run the existing tests a code change reaches, and report the gaps; never starts a plan run itself. |
| [`mabl-playwright-export`](plugins/mabl/skills/mabl-playwright-export/SKILL.md) | Move a mabl browser test into your Playwright project, fitted to its config and run locally until it passes. |

### MCP servers

The plugin also configures three MCP servers (Claude Code wires these automatically):

| Server | Type | Purpose |
|--------|------|---------|
| `mabl` | Hosted (`https://mcp.mabl.com/mcp`) | Structured tools for your workspace: failure analysis with root-cause inference, test details, applications, environments, credentials, and more. |
| `chrome-for-mabl` | Local (`npx chrome-devtools-mcp@1.16.0`) | Attaches to the Chrome instance that `mabl agent debug session` launches, so the agent can see and drive the live browser while reproducing a failure. |
| `chrome-devtools` | Local (`npx chrome-devtools-mcp@1.16.0`) | Drives its own real Chrome instance so the agent can explore an app while designing test coverage — not attached to a debug session. |

## Prerequisites

1. A [mabl account](https://www.mabl.com/trial-registration) (free trial available).
2. The mabl CLI, authenticated:

   ```bash
   npm install -g @mablhq/mabl-cli@2.157.19
   mabl auth login --auto
   ```

   If the CLI is missing or too old, the skills detect that and install or upgrade it for you — but you still need to run `mabl auth login --auto` once.

3. Node.js 20+ (the local MCP server runs via `npx`).

## Installation

### Claude Code

```
/plugin marketplace add mablhq/skills
/plugin install mabl@mabl
```

That's it — skills and all three MCP servers are configured in one step.

### Cursor

The repo is also a Cursor plugin (`.cursor-plugin/`). It installs through a Cursor team marketplace:

1. An admin opens **Dashboard → Settings → Plugins**, and under **Team Marketplaces** clicks **Add Marketplace → Import from Repo**.
2. Enter the repo URL: `https://github.com/mablhq/skills`
3. Developers then install `mabl` from the **Customize** panel in the Cursor sidebar.

Skills and all three MCP servers are configured in one step.

### GitHub Copilot in VS Code

The repo is also a native VS Code agent plugin (root `plugin.json`). Install it straight from source:

1. Open the Command Palette (`⌘⇧P` / `Ctrl+Shift+P`).
2. Run **Chat: Install Plugin From Source**.
3. Enter the repo URL: `https://github.com/mablhq/skills`
4. Trust the plugin when prompted.

Skills and all three MCP servers are configured in one step. To roll it out across a team, add the repo as a marketplace in your `chat.plugins.marketplaces` setting (or a workspace `.github/copilot/settings.json`) and enable `mabl`.

### OpenAI Codex

The repo is also a Codex plugin. Codex installs plugins from a marketplace, so add this repo as one and install `mabl`:

```bash
codex plugin marketplace add mablhq/skills
codex plugin add mabl@mabl
```

Skills and all three MCP servers are configured in one step. The hosted `mabl` server uses OAuth — Codex prompts you to authorize it on first use.

### Devin

The repo is also a Devin plugin (`plugins/mabl/.devin-plugin/`). Devin installs it from the `plugins/mabl` subdirectory. In Devin for Terminal:

```bash
devin plugins install mablhq/skills#plugins/mabl
```

Or in the Devin web app:

1. Open **Customize → Plugins → Add plugin → From repository**.
2. Enter `mablhq/skills` with the subdirectory `plugins/mabl`.
3. Choose personal or organization scope.

Skills and all three MCP servers are configured in one step. The hosted `mabl` server uses OAuth — Devin prompts you to authorize it on first use.

### Google Antigravity

The repo is also an Antigravity plugin (`plugins/mabl/.antigravity-plugin/`). Antigravity installs it from the `plugins/mabl` subdirectory. With the [Antigravity CLI](https://antigravity.google/docs/getting-started/):

```bash
agy plugin install https://github.com/mablhq/skills/tree/main/plugins/mabl
```

Without the CLI, copy that folder into Antigravity's plugins directory instead:

```bash
git clone https://github.com/mablhq/skills.git
cp -R skills/plugins/mabl ~/.gemini/config/plugins/mabl
```

Restart Antigravity, and `mabl` appears under **Customizations → Installed**. Skills and all three MCP servers are configured in one step. The hosted `mabl` server uses OAuth — Antigravity prompts you to authorize it on first use.

### GitHub Copilot CLI (and other agents) via `gh skill`

```bash
# install the skills into the current project
gh skill install mablhq/skills mabl-init
gh skill install mablhq/skills mabl-test-authoring
gh skill install mablhq/skills mabl-test-coverage-design
gh skill install mablhq/skills mabl-test-edit
gh skill install mablhq/skills mabl-test-edit-verify
gh skill install mablhq/skills mabl-version-compare
gh skill install mablhq/skills mabl-debug
gh skill install mablhq/skills mabl-test-impact
gh skill install mablhq/skills mabl-playwright-export
```

`gh skill install` installs skills only. The skills also need their MCP servers — `mabl-init` uses the hosted `mabl` server, and the debugging and test-impact skills also use the `chrome-*` servers — so add them to your agent's MCP configuration:

```json
{
  "mcpServers": {
    "chrome-for-mabl": {
      "command": "npx",
      "args": ["-y", "chrome-devtools-mcp@1.16.0", "--browserUrl", "http://127.0.0.1:9222"]
    },
    "chrome-devtools": {
      "command": "npx",
      "args": ["-y", "chrome-devtools-mcp@1.16.0"]
    },
    "mabl": {
      "type": "http",
      "url": "https://mcp.mabl.com/mcp"
    }
  }
}
```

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

---

© mabl Inc. Licensed under the [MIT License](LICENSE).
