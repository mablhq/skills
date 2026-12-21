# CLAUDE.md

This repo is the public home of mabl's agent skills. One repo, seven install surfaces — all sharing **one plugin home, `plugins/mabl/`**. That directory holds the skills, the MCP config, and each surface's plugin manifest; there is exactly one copy of everything. The repo root holds only the per-surface marketplace files that point into it (plus the Copilot manifest, which has to live at the root — see below).

Why a subdirectory and not the repo root? **Codex.** Its marketplace requires each plugin in a subdirectory (`codex plugin add` rejects the repo root as a plugin) and copies that subdir into its cache **without following symlinks** — so the skills and MCP config have to be real files inside the plugin dir, not links back to the root. Rather than keep a second copy in sync, `plugins/mabl/` *is* the home and the other surfaces point at it.

- **OpenAI Codex plugin** (`mabl`) — manifest `plugins/mabl/.codex-plugin/plugin.json`, listed by `.agents/plugins/marketplace.json` (`source: ./plugins/mabl`). Reads `plugins/mabl/skills/` and `plugins/mabl/.mcp.json`. Codex reads the same `.mcp.json` shape as Claude (camelCase `mcpServers`, `type: http` remote servers with OAuth).
- **Claude Code plugin** (`mabl`) — manifest `plugins/mabl/.claude-plugin/plugin.json`; marketplace `.claude-plugin/marketplace.json` at the root with `source: ./plugins/mabl`. Claude reads skills and `.mcp.json` by convention at the plugin root (`plugins/mabl/`).
- **Cursor plugin** (`mabl`) — manifest `plugins/mabl/.cursor-plugin/plugin.json`; marketplace `.cursor-plugin/marketplace.json` at the root with `source: ./plugins/mabl`. Cursor reads MCP servers from `plugins/mabl/mcp.json` (note: not `.mcp.json` — Cursor only reads `mcp.json`).
- **GitHub Copilot / VS Code plugin** (`mabl`) — manifest is the **root `plugin.json`**, because VS Code's plugin loader checks for a manifest at the repo root. It points into the home: `"skills": "plugins/mabl/skills/"`, `"mcpServers": "plugins/mabl/.mcp.json"`.
- **Devin plugin** (`mabl`) — manifest `plugins/mabl/.devin-plugin/plugin.json`, installed from the subdirectory (`devin plugins install mablhq/skills#plugins/mabl`, or the web app's **From repository** with subdirectory `plugins/mabl`). Reads `plugins/mabl/skills/` and `plugins/mabl/.mcp.json`. Devin would also install from `.claude-plugin/plugin.json` alone (it falls back to it and finds `skills/` and `.mcp.json` by convention). We ship a Devin manifest anyway so Devin support is visible to anyone browsing the repo, and so CI checks its parity like every other surface.
- **Google Antigravity plugin** (`mabl`) — manifest `plugins/mabl/.antigravity-plugin/plugin.json`, installed from the subdirectory (`agy plugin install https://github.com/mablhq/skills/tree/main/plugins/mabl`, or by copying `plugins/mabl/` into `~/.gemini/config/plugins/mabl` — the folder name must match the manifest `name`). Reads `plugins/mabl/skills/` and `plugins/mabl/mcp_config.json`, which has its own shape: remote servers take `serverUrl`, not `type: http` + `url`. The manifest also carries Antigravity's listing fields (`displayName`, square `logo` at `assets/icon.png`, up to 3 `suggestedPrompts`), and `plugins/mabl/README.md` is the pre-install page its marketplace shows — refresh its skill table along with the root one. Antigravity namespaces each server as `mabl_<server>`; the skills' `mcp__mabl__*` names still resolve in practice.
- **`gh skill install` source** — skills discovered via the `skills/*/SKILL.md` convention, which `gh skill` finds even nested under a prefix (`plugins/mabl/skills/...`).

### Changing a skill? Bump the version and update the docs

When you change something a plugin consumer sees — a skill's behavior, a new or
removed skill, an MCP server — **bump `version`** (all manifests; see "Keep the
manifests and MCP files in sync" below), add a `CHANGELOG.md` entry (see
"Changelog" below), and refresh the skill's row in `README.md` if what it does
changed. Skip all three only for changes no consumer ever sees (internal
comments, CI-only tweaks).

### Keep the manifests and MCP files in sync

The six plugin manifests — `plugins/mabl/.claude-plugin/plugin.json`, `plugins/mabl/.cursor-plugin/plugin.json`, `plugins/mabl/.codex-plugin/plugin.json`, `plugins/mabl/.devin-plugin/plugin.json`, `plugins/mabl/.antigravity-plugin/plugin.json`, and the root `plugin.json` (Copilot) — describe the same plugin. When you bump `version` or change `name`/`description`/`author`, update **all six** (and the `version` in the three `marketplace.json` files, which isn't parity-checked). CI checks this parity.

The one remaining duplication is MCP config: `plugins/mabl/mcp.json` (Cursor) must be a byte-identical copy of `plugins/mabl/.mcp.json` (Claude/Copilot/Codex). Cursor refuses any other filename, so the two can't be collapsed — CI enforces they match. Antigravity's `plugins/mabl/mcp_config.json` can't be a copy (its remote servers take `serverUrl`), so CI instead checks it declares the same servers with the same commands, pins, and URLs — move an `npx` pin in all three files.

CI validates the manifests and the MCP files (`.github/workflows/validate-plugin.yml`).

### Changelog

There's no separate release step here — merging to `main` ships the plugin.
So every PR that bumps `version` (see above) adds its own entry directly to
the top of `CHANGELOG.md`, no `[Unreleased]` staging section. Format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/):

```markdown
## [<version>] - <YYYY-MM-DD>
### Added
- Short, user-facing description of what changed and why it matters.
```

Use whichever categories apply — `Added`, `Changed`, `Fixed`, `Removed`,
`Security` — and only the ones you need.

Skip the entry only when a change has no effect on what a plugin consumer
sees (typo fixes in internal comments, CI-only changes, etc) — those PRs
don't bump `version` either.

## Writing PRs

This repo is public — external developers read our PRs. Write them short and human:

- Lead with what changed and why it matters, in plain sentences. The diff shows the rest.
- A few paragraphs, not a report. Skip the `### Testing` / `### Follow-up` headers and bullet dumps unless the PR is genuinely large.
- No AI boilerplate: no "This PR introduces...", no generated-by footer, no emoji section markers.
- Keep the one caveat that actually matters; drop the exhaustive list.

## Rules for every skill

### Skills must be self-contained

`gh skill install` copies ONE skill folder at a time. Anything a skill needs (references, scripts, version pins) must live inside its own `plugins/mabl/skills/<name>/` folder. Never reference files from outside the skill folder.

For the same reason, a body that routes the reader to a **sibling skill** has to confirm that skill is there first — someone who installed only the skill they're reading has no other copy to route to. Keep the block to three lines, at the place the reference actually happens:

```markdown
**Requires `mabl-test-edit`.** If that skill isn't there, stop and say which
skill is missing — don't attempt the edit yourself, and don't guess how to
install it, because that depends on how this skill was installed.
```

**`**Requires \`<name>\`.**` is the checked token.** A structural declaration, not a sentence: CI verifies it exactly, it reads as prose, and it names the skill so the error message is right. Every other word around it is free to edit. What CI can't verify is that the fallback beside it is correct — that stays a review item.

**Name the missing skill, never an install command.** A skill cannot know which of the seven surfaces installed it, so `gh skill install ...` is wrong guidance for the six readers who used a plugin instead. Report what's missing and let the user install it their way.

Don't name a sibling where nothing routes there — say the thing itself instead.

**A `description` routes for the matcher, not mid-workflow, so it needs no declaration.** Six of the eight cross-skill references in this repo sit in frontmatter descriptions (`for CREATING a new test use mabl-test-authoring`), and CI deliberately exempts them: that text tells a reader they're in the wrong skill, it isn't a hand-off they depend on to finish a task. Forcing a declaration there would also spend the 1024-character budget the description is fighting for.

**Routing lives in `SKILL.md`.** A `references/` file carries mechanics, not hand-offs — a reference restating a route is a second copy of a decision `SKILL.md` owns. CI checks every `.md` in the skill folder and wants the declaration in the *same file* as the mention, because a reference is loaded on its own and an agent acting from one may not have `SKILL.md` in context. A reference that trips this usually wants rewording rather than a second copy of the declaration.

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
claude plugin validate --strict .                      # marketplace + Claude manifest
node .github/scripts/validate-copilot-manifest.mjs     # root plugin.json (Copilot) + parity
node scripts/validate-template.mjs                      # Cursor manifests (official validator)
node .github/scripts/validate-cursor-parity.mjs        # mcp.json == .mcp.json + Cursor/Claude parity
node .github/scripts/validate-codex-parity.mjs         # Codex/Claude manifest parity + marketplace
node .github/scripts/validate-devin-parity.mjs         # Devin/Claude manifest parity + plugin paths
node .github/scripts/validate-antigravity-parity.mjs   # Antigravity manifest parity, paths, and mcp_config.json vs .mcp.json
node --test .github/scripts/lib/frontmatter.test.mjs    # the frontmatter reader's folding rules
node --test .github/scripts/lib/line-ceiling.test.mjs   # the SKILL.md line ceiling
node --test .github/scripts/lib/allowed-tools.test.mjs  # allowed-tools MCP name pairing
node .github/scripts/validate-skills.mjs               # skill frontmatter, description budget, line ceiling, body byte budget, allowed-tools pairing, sibling dependency declarations
claude plugin test plugins/mabl                         # the Claude-only mod in plugins/mabl/mod (its tests/*.test.ts)
pnpm install && pnpm check                              # ESLint + Prettier on the mod (`pnpm fix` applies the fixes)
```

`scripts/validate-template.mjs` is vendored verbatim from [`cursor/plugin-template`](https://github.com/cursor/plugin-template) — it's the validator the Cursor team's submission checklist runs. Keep it in sync if that upstream script changes. Its "no hooks/hooks.json" line is an expected warning (the Claude-only mod declares its hooks in `plugins/mabl/mod/hooks.json`), not an error.

To test the Claude plugin end to end: `claude --plugin-dir <this repo>/plugins/mabl` in any project, or `/plugin marketplace add <this repo path>` + `/plugin install mabl@mabl`.

To test the Copilot plugin: in VS Code, run **Chat: Install Plugin From Source** and point it at this repo (a local path or the GitHub URL).

To test the Cursor plugin: import this repo as a team marketplace (Cursor **Dashboard → Settings → Plugins → Add Marketplace → Import from Repo**), then install `mabl` from the **Customize** panel.

To test the Codex plugin: `codex plugin marketplace add .` (or `mablhq/skills`) then `codex plugin add mabl@mabl`. Confirm with `codex plugin list` (should be `installed, enabled`) and `codex mcp list` (both servers present; the `mabl` server shows `Auth: OAuth`).

To test the Devin plugin: in Devin for Terminal, `devin plugins install --local ./plugins/mabl`, then `devin plugins info mabl` should list the nine skills and three MCP servers. Remove it afterwards with `devin plugins remove mabl`.

To test the Antigravity plugin: `agy plugin validate ./plugins/mabl`, then copy `plugins/mabl` to `~/.gemini/config/plugins/mabl` and restart Antigravity. `mabl` should appear under **Customizations → Installed** with the nine skills and three MCP servers. Remove it afterwards with `rm -rf ~/.gemini/config/plugins/mabl`.

## Relationship to the mabl CLI

The mabl CLI no longer bundles these skills; this repo is their only source. Fix a skill here, and nowhere else.
