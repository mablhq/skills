# Contributing

Thanks for looking. This repo holds mabl's agent skills and the mabl MCP
server's public documentation, packaged as one plugin for several coding agents.

Anyone may open a pull request. You do not need to ask first.

## Before you start

Two short pages carry everything that decides whether a change can be merged:

- **[What a skill is](docs/what-is-a-skill.md)** — read this before adding or
  changing a skill. The `description` field is a routing interface, not
  documentation, and it is where most skill PRs go wrong.
- **[Branching and releases](docs/branching.md)** — read this before opening the
  PR. Merging to `main` ships to every install, so a change a consumer would
  notice bumps the version in the same PR.

## Opening a pull request

```bash
git checkout main && git pull
git checkout -b skill/my-change   # or fix/… docs/… ci/…
```

Branch prefixes are `skill/`, `fix/`, `docs/`, and `ci/`. Keep the branch to one
change and let it be short-lived.

Write the PR short and human. Lead with what changed and why it matters, in
plain sentences — a few paragraphs, not a report. The diff shows the rest. Skip
the AI boilerplate: no "This PR introduces…", no generated-by footer, no emoji
section markers. The template will prompt you for the rest.

If a consumer would notice the change, bump `version` in all 9 places and add
an entry to the top of `CHANGELOG.md`. Otherwise, do neither.

This repo is public. Please keep internal ticket references, internal service
names, and customer names out of PR titles, descriptions, and code.

## Validating locally

CI runs the same checks on every PR, but running them first is faster than
waiting:

```bash
claude plugin validate .                             # marketplace + Claude manifest
node .github/scripts/validate-copilot-manifest.mjs   # root plugin.json + parity
node scripts/validate-template.mjs                   # Cursor manifests
node .github/scripts/validate-cursor-parity.mjs      # mcp.json == .mcp.json
node .github/scripts/validate-codex-parity.mjs       # Codex parity + no symlinks
node .github/scripts/validate-gemini-manifest.mjs    # Gemini manifest + context file
node .github/scripts/validate-antigravity-manifest.mjs # Antigravity manifest + mcp_config.json
node .github/scripts/validate-mcp-url-parity.mjs     # one endpoint everywhere
```

To try the plugin end to end, point a client at your checkout:

```bash
claude --plugin-dir .
```

## If you are adding or changing a skill

Ship eval cases with it — at minimum one case that must fire the skill and one
near-miss that must not. [`evals/README.md`](evals/README.md) explains the
layout and how to run them.

```bash
claude plugin eval .
```

Paste the result into the PR. A skill's description is the only thing the model
reads when deciding whether to fire, so "it looks right" is not evidence.

## Review

A code owner approves every change. Adding or removing a skill gets the closest
look, because a new description changes how every *other* skill routes — a
new-file diff is a whole-repo change.

Expect questions about the `description` before questions about the procedure.
That is where the leverage is.
