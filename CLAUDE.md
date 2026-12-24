# CLAUDE.md

This repo is the public home of mabl's agent skills **and** of the hosted mabl MCP server's public documentation. **The repo root is the plugin.** `skills/`, `.mcp.json`, `mcp.json`, `assets/`, and each surface's manifest sit at the root, and every surface reads the same files — there is exactly one copy of everything.

### What the layout actually has to satisfy

Only one hard constraint, and it is not about directory depth:

> **Nothing a plugin manifest points at may be a symlink.** Codex copies the plugin directory into its cache and does not follow symlinks — it drops the linked content and `codex plugin add` still reports success. A symlinked `skills/` ships a plugin with zero skills and no error anywhere. Measured on codex-cli 0.149.1; `.github/scripts/validate-codex-parity.mjs` now fails the build on it.

An earlier version of this file claimed Codex also "rejects the repo root as a plugin", which is why the tree used to live under `plugins/mabl/`. That is false — a root-level plugin installs fine in both Codex and Claude Code. The subdirectory bought nothing and cost Gemini its skills, so the tree moved up.

Two things the root layout is load-bearing for:

- **Gemini** discovers skills only at `<extension root>/skills/` and its manifest schema has no field to point elsewhere. Root is the only place it will find them.
- **Copilot / VS Code** checks the repo root for `plugin.json`.

One cost, worth knowing before anyone adds bulk to the root: **Codex caches the whole plugin directory**, which is now the whole repo — `.github/`, `docs/`, `scripts/`, and git history included. `obra/superpowers` solves this with an external packaging script that builds a rootless archive; we accept the weight instead. Gemini already copied the whole repo either way.

### The surfaces

- **Claude Code plugin** (`mabl`) — `.claude-plugin/plugin.json`; marketplace `.claude-plugin/marketplace.json` with `source: "./"`. Reads `skills/` and `.mcp.json` by convention. Its manifest also points `hooks` and `types` at `mod/`, the Claude Code-only live mabl view; no other surface loads it.
- **OpenAI Codex plugin** (`mabl`) — `.codex-plugin/plugin.json`, listed by `.agents/plugins/marketplace.json` (`source.path: "./"`). Reads the same `.mcp.json` shape as Claude. Codex also lists `mabl` in its plugin directory, but that copy is a ZIP uploaded to OpenAI, not read from this repo: it changes only when someone uploads a new one, and the directory allows one MCP server and no lifecycle hooks.
- **Cursor plugin** (`mabl`) — `.cursor-plugin/plugin.json`; marketplace `.cursor-plugin/marketplace.json`. Cursor reads MCP servers from `mcp.json` (not `.mcp.json` — it only reads that filename).
- **GitHub Copilot / VS Code plugin** (`mabl`) — the root `plugin.json`, pointing at `skills/` and `.mcp.json`.
- **Gemini CLI extension** (`mabl`) — the root `gemini-extension.json`, with `GEMINI.md` as its context file and `skills/` picked up automatically. It ships the hosted `mabl` server only; the two local `chrome-*` servers are not in its manifest.
- **Devin plugin** (`mabl`) — `.devin-plugin/plugin.json`, installed from the repo root (`devin plugins install mablhq/mabl-for-agents`, or the web app's **From repository**). Reads `skills/` and `.mcp.json`. Devin would also install from `.claude-plugin/plugin.json` alone (it falls back to it and finds `skills/` and `.mcp.json` by convention). We ship a Devin manifest anyway so Devin support is visible to anyone browsing the repo, and so CI checks its parity like every other surface.
- **Antigravity plugin** (`mabl`) — `.antigravity-plugin/plugin.json`, which Antigravity reads in preference to the root `plugin.json` (its schema rejects the Copilot-only fields there), plus the root `mcp_config.json`. Reads `skills/` by convention. Its `mabl` server authenticates with a workspace API key the user is prompted for on enable, because Antigravity's browser sign-in for remote MCP servers does not complete against the hosted server. The manifest also carries Antigravity's listing fields (`displayName`, a square `logo` at `assets/icon.png`, `category`, up to 3 `suggestedPrompts`), and its marketplace shows the root `README.md` as the pre-install page. Antigravity namespaces each server as `mabl_<server>`; the skills' `mcp__mabl__*` names still resolve in practice.
- **`gh skill install` source** — skills discovered via the `skills/*/SKILL.md` convention.

### One thing that is deliberately not here

**`server.json` is not here.** The MCP Registry listing (`com.mabl/mcp`) is published separately. A copy in this repo would be a second source of truth that the registry never reads — it would rot and misreport the version. Link to the registry listing instead.

**`GEMINI.md` overlaps the skills, and nothing checks it.** It carries its own tool-usage guidance — call `list_mabl_workspaces` first, the resource-ID suffix table, "start from a failure, not a list" — which covers ground `mabl-init` and `mabl-debug` also cover. They can disagree without CI noticing. When you change guidance in one, check the other.

### Changing a skill? Bump the version and update the docs

When you change something a plugin consumer sees — a skill's behavior, a new or
removed skill, an MCP server — bump `version` in all nine places (see "Keep the
manifests and MCP files in sync" below), add a `CHANGELOG.md` entry (see
"Changelog" below), and refresh the skill's row in `README.md` if what it does
changed. Skip all three only for changes no consumer ever sees (internal
comments, CI-only tweaks). [docs/branching.md](docs/branching.md) lists what to
do once a version bump merges.

### Keep the manifests and MCP files in sync

The seven manifests — `.claude-plugin/plugin.json`, `.cursor-plugin/plugin.json`, `.codex-plugin/plugin.json`, `.devin-plugin/plugin.json`, `.antigravity-plugin/plugin.json`, the root `plugin.json` (Copilot), and the root `gemini-extension.json` — describe the same plugin. When you bump `version` or change `name`/`description`, update **all seven** (and the `version` in the two `marketplace.json` files that carry one, which isn't parity-checked). CI checks this parity. `gemini-extension.json` is checked on `name`/`version`/`description` only, because its schema defines no `author`.

`gemini-extension.json`'s version tracks this plugin bundle, same as the other six. It used to track the docs and registry listing in the old `mabl-mcp-server` repo, which is why its history jumps from 1.0.3 to the plugin's version — that's the lineages merging, not a mistake to correct.

The one remaining duplication is MCP config: `mcp.json` (Cursor) must be a byte-identical copy of `.mcp.json` (Claude/Copilot/Codex). Cursor refuses any other filename, so the two can't be collapsed — CI enforces they match. `mcp_config.json` (Antigravity) carries the same two local servers plus a `mabl` entry that sends an API-key header instead of using OAuth, so it is deliberately not a copy; CI checks its local servers and its endpoint against `.mcp.json`, and that every `${VAR}` it interpolates is declared. Move an `npx` pin in all three files.

CI validates the manifests and the MCP files (`.github/workflows/validate-plugin.yml`).

### Changelog

Merging to `main` ships the plugin, so every PR that bumps `version` adds its
own entry directly to the top of `CHANGELOG.md`, with no `[Unreleased]` staging
section.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/):

```markdown
## [<version>] - <YYYY-MM-DD>
### Added
- Short, user-facing description of what changed and why it matters.
```

Use whichever categories apply — `Added`, `Changed`, `Fixed`, `Removed`,
`Security` — and only the ones you need.

Skip the entry only when a change has no effect on what a plugin consumer
sees (typo fixes in internal comments, CI-only changes, etc).

## Writing PRs

`.github/pull_request_template.md` prompts for the structure. This repo is
public — external developers read our PRs. Write them short and human:

- Lead with what changed and why it matters, in plain sentences. The diff shows the rest.
- A few paragraphs, not a report. No headers beyond the ones the template gives you, and no bullet dumps, unless the PR is genuinely large.
- No AI boilerplate: no "This PR introduces...", no generated-by footer, no emoji section markers.
- Keep the one caveat that actually matters; drop the exhaustive list.
- Nothing internal: no ticket detail, internal service or infrastructure names, customer names, or registry hosts.

## Rules for every skill

The full definition — what a skill is, what is not a skill, and why the
`description` is a routing interface rather than documentation — lives in
[docs/what-is-a-skill.md](docs/what-is-a-skill.md). The mechanical rules
below are the ones CI and review check most often.

### Skills must be self-contained

`gh skill install` copies ONE skill folder at a time. Anything a skill needs (references, scripts, version pins) must live inside its own `skills/<name>/` folder. Never reference files from outside the skill folder.

For the same reason, a body that routes the reader to a **sibling skill** has to confirm that skill is there first — someone who installed only the skill they're reading has no other copy to route to. Keep the block to three lines, at the place the reference actually happens:

```markdown
**Requires `mabl-test-edit`.** If that skill isn't there, stop and say which
skill is missing — don't attempt the edit yourself, and don't guess how to
install it, because that depends on how this skill was installed.
```

**`**Requires \`<name>\`.**` is the checked token.** A structural declaration, not a sentence: CI verifies it exactly, it reads as prose, and it names the skill so the error message is right. Every other word around it is free to edit. What CI can't verify is that the fallback beside it is correct — that stays a review item.

**Name the missing skill, never an install command.** A skill cannot know which of the eight surfaces installed it, so `gh skill install ...` is wrong guidance for the seven readers who used a plugin instead. Report what's missing and let the user install it their way.

Don't name a sibling where nothing routes there — say the thing itself instead.

**A `description` routes for the matcher, not mid-workflow, so it needs no declaration.** Six of the eight cross-skill references in this repo sit in frontmatter descriptions (`for CREATING a new test use mabl-test-authoring`), and CI deliberately exempts them: that text tells a reader they're in the wrong skill, it isn't a hand-off they depend on to finish a task. Forcing a declaration there would also spend the 1024-character budget the description is fighting for.

**Routing lives in `SKILL.md`.** A `references/` file carries mechanics, not hand-offs — a reference restating a route is a second copy of a decision `SKILL.md` owns. CI checks every `.md` in the skill folder and wants the declaration in the *same file* as the mention, because a reference is loaded on its own and an agent acting from one may not have `SKILL.md` in context. A reference that trips this usually wants rewording rather than a second copy of the declaration.

### Scope Bash in `allowed-tools` to the commands the skill runs

`allowed-tools` pre-approves tools while the skill is active; it doesn't restrict them. A bare `Bash` therefore lets any shell command run without asking, and the Claude plugin directory refuses it. List each command instead: `Bash(mabl agent debug *)`, `Bash(jq *)`, `Bash(npm install -g @mablhq/mabl-cli@<pin>)`. A command left off still works; the user is asked first.

### Folder name = frontmatter name

The frontmatter `name` in `SKILL.md` must match the folder name exactly, lowercase with hyphens. Mismatched or prefixed names (`mabl/debug`, `mabl:debug`) silently fail to load in Copilot. CI checks this.

### Descriptions have a 1024-character budget

OpenAI Codex hard-truncates a skill description at 1024 characters, mid-word, so anything past that never reaches the matcher that decides whether the skill fires. CI measures the description the way a YAML loader resolves it — a block scalar joined into one line — and fails over budget. Front-load scope and triggers, and keep boundary clauses and negative triggers ahead of anything optional so truncation can't eat them.

### SKILL.md bodies have a 24,000-byte budget

Google Antigravity loads only the first 24,000 bytes of a `SKILL.md` body, and silently drops the rest (an agent can still read the whole file if prompted, but it won't on its own). CI fails any body over budget. Keep the workflow spine in `SKILL.md` — every step, decision point, and hard rule — and move lookup material (field tables, worked examples, templates, command details) into `references/`, with a pointer at the moment the reader needs it.

### Frontmatter carries only the six spec keys

`name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools` — the full list the Agent Skills spec allows. Any other key makes claude.ai skill upload, the Skills API, and `package_skill.py` fail with a hard "Unexpected key(s)" error, so Claude Code-only fields (`disable-model-invocation`, `user-invocable`, `model`, `context`, `hooks`) stay out; a plugin-delivered skill carrying `disable-model-invocation` is also invisible in Cursor. CI checks this.

### Any skill that uses the mabl CLI carries the prerequisite block

A `SKILL.md` whose body invokes the mabl CLI — for anything — must begin its instructions with a Prerequisites section that (1) installs the CLI if missing and (2) upgrades it if older than the minimum version the skill needs. A skill that never runs a `mabl` command doesn't carry the block: it installs and version-checks a binary, which is a real prerequisite where a command runs and dead weight where none does.

Where a skill drives the CLI on only some of its paths, say so rather than opening with an unconditional install. An `npm install -g` and a browser login sitting under a section that says another surface suffices tells a reader on that surface to do work they don't need.

Use this canonical block, adjusting `MIN_MABL_CLI_VERSION` to the oldest CLI version that supports the commands the skill uses:

```bash
# Check the mabl CLI is installed and recent enough; install/upgrade if not
MIN_MABL_CLI_VERSION=2.111.0
command -v mabl >/dev/null 2>&1 || npm install -g @mablhq/mabl-cli@2.158.17
[ "$(printf '%s\n%s' "$MIN_MABL_CLI_VERSION" "$(mabl --version)" | sort -V | head -1)" = "$MIN_MABL_CLI_VERSION" ] || npm install -g @mablhq/mabl-cli@2.158.17
```

When you add a skill or change a skill's CLI usage, re-check its `MIN_MABL_CLI_VERSION`.

Every install names an exact CLI version, never a bare package or `@latest` — the Claude plugin directory rejects anything that could run code newer than what was reviewed. The same goes for any `npx` package, in `.mcp.json` or in prose. To move the CLI pin, change `@mablhq/mabl-cli@<version>` everywhere in one PR; it must stay at or above every skill's `MIN_MABL_CLI_VERSION`.

## Validation

Run these before pushing (CI runs the same checks on every PR via `.github/workflows/validate-plugin.yml`):

```bash
claude plugin validate .                               # marketplace + Claude manifest
node .github/scripts/validate-copilot-manifest.mjs     # root plugin.json (Copilot) + parity
node scripts/validate-template.mjs                      # Cursor manifests (official validator)
node .github/scripts/validate-cursor-parity.mjs        # mcp.json == .mcp.json + Cursor/Claude parity
node .github/scripts/validate-codex-parity.mjs         # Codex/Claude manifest parity + marketplace
node .github/scripts/validate-gemini-manifest.mjs     # Gemini manifest parity + context file exists
node .github/scripts/validate-antigravity-manifest.mjs # Antigravity manifest parity + mcp_config.json
node .github/scripts/validate-mcp-url-parity.mjs      # one endpoint across manifests and docs
node .github/scripts/validate-devin-parity.mjs         # Devin/Claude manifest parity + plugin paths
node --test .github/scripts/lib/frontmatter.test.mjs    # the frontmatter reader's folding rules
node --test .github/scripts/lib/line-ceiling.test.mjs   # the SKILL.md line ceiling
node --test .github/scripts/lib/allowed-tools.test.mjs  # allowed-tools MCP name pairing
node .github/scripts/validate-skills.mjs               # skill frontmatter, description budget, line ceiling, body byte budget, allowed-tools pairing, sibling dependency declarations
claude plugin test .                                    # the Claude-only mod in mod/ (its tests/*.test.ts)
pnpm install && pnpm check                              # ESLint + Prettier on the mod (`pnpm fix` applies the fixes)
```

`scripts/validate-template.mjs` is vendored verbatim from [`cursor/plugin-template`](https://github.com/cursor/plugin-template) — it's the validator the Cursor team's submission checklist runs. Keep it in sync if that upstream script changes. Its "no hooks/hooks.json" line is an expected warning (the Claude-only mod declares its hooks in `mod/hooks.json`), not an error.

To test the Claude plugin end to end: `claude --plugin-dir <this repo>` in any project, or `/plugin marketplace add <this repo path>` + `/plugin install mabl@mabl`.

To test the Copilot plugin: in VS Code, run **Chat: Install Plugin From Source** and point it at this repo (a local path or the GitHub URL).

To test the Cursor plugin: import this repo as a team marketplace (Cursor **Dashboard → Settings → Plugins → Add Marketplace → Import from Repo**), then install `mabl` from the **Customize** panel.

To test the Codex plugin: `codex plugin marketplace add .` (or `mablhq/mabl-for-agents`) then `codex plugin add mabl@mabl`. Confirm with `codex plugin list` (should be `installed, enabled`) and `codex mcp list` (all three servers present; the `mabl` server shows `Not logged in` until you authorize it). Also check the cache under `~/.codex/plugins/cache/mabl/mabl/<version>/` actually contains `skills/` — a symlink would leave it empty without failing the install.

To test the Gemini extension: `gemini extensions install <path to this repo> --consent`, then `gemini extensions list` and `/mcp auth mabl` inside `gemini`. Expect the `mabl` server, the `GEMINI.md` guidance, and all nine skills. If `extensions list` reports the server but no skills, `skills/` has moved off the repo root.

To test the Antigravity plugin: `agy plugin validate --strict .`, then `agy plugin install <path to this repo>`. The plugin installs disabled because it declares a variable; `agy plugin enable mabl` (or the toggle under **Customizations > Installed**) prompts for the API key. Expect all nine skills and all three servers in `agy plugin list --json`.

To test the Devin plugin: in Devin for Terminal, `devin plugins install --local .`, then `devin plugins info mabl` should list the nine skills and three MCP servers. Remove it afterwards with `devin plugins remove mabl`.


## Relationship to the mabl CLI

The mabl CLI no longer bundles these skills; this repo is their only source. Fix a skill here, and nowhere else.

One thing survives that boundary: `mabl-debug`'s command reference documents real `mabl agent debug …` commands, so the skills still depend on the CLI's *debug* surface. When a CLI change renames or removes a debug command, `skills/mabl-debug/references/command-reference.md` has to follow — a skill that tells the agent to run a command that no longer exists fails at the worst moment.
