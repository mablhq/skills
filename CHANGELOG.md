# Changelog

All notable changes to the `mabl` plugin and to the mabl MCP server's public
documentation are documented here. Format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Version numbers match
the `version` field in `plugin.json` (kept in sync across all manifests — see
`CLAUDE.md`).

## [1.17.1] - 2026-12-23
### Changed
- Seven skills no longer pre-approve every shell command. `mabl-debug`,
  `mabl-playwright-export`, `mabl-test-authoring`, `mabl-test-coverage-design`,
  `mabl-test-edit`, and `mabl-version-compare` pre-approve only the `mabl`
  commands they run, the pinned CLI install, and (where a recipe uses it) `jq`.
  `mabl-version-compare` can also write its saved diffs under `.mabl/`.
  `mabl-init` runs no shell commands, so it pre-approves none. Any other
  command, such as `npx playwright test`, now asks first.

## [1.17.0] - 2026-12-22
### Added
- The mabl MCP server's public documentation now lives here: `GEMINI.md`,
  `docs/TOOLS.md`, `docs/authentication.md`, and `SECURITY.md`, merged in from
  the separate `mabl-mcp-server` repository.
- Gemini CLI as an install surface (`gemini-extension.json` at the repo root).
  Gemini gets the skills, the hosted `mabl` MCP server, and the `GEMINI.md`
  tool-usage guidance.
- CI validates the Gemini and Antigravity manifests (parity with the Claude
  manifest, Antigravity's local servers matching `.mcp.json`, every `${VAR}`
  declared) and checks the hosted endpoint agrees everywhere it is written.
- CI now rejects a symlinked `skills/`, MCP config, or logo. Codex copies the
  plugin directory without following symlinks and drops symlinked content
  *silently* — `codex plugin add` still reports success — so a symlink would
  ship a plugin with no skills and nothing would catch it.
- CI now asserts `skills/` exists at the repo root, so the tree can't drift back
  under a subdirectory and quietly strand Gemini.
### Changed
- The plugin is now the repo root. `skills/`, `mod/`, `.mcp.json`, `mcp.json`,
  `assets/`, and the per-surface plugin manifests move up from `plugins/mabl/`;
  the marketplaces point at `./`. The plugin's name and contents don't change.
  Devin and Antigravity now install from the repo root, so a Devin or
  Antigravity plugin installed from `plugins/mabl` needs reinstalling with the
  commands in `README.md`.
- The repository is renamed from `mablhq/skills` to `mablhq/mabl-for-agents`,
  and every install command and manifest uses the new name. GitHub redirects
  the old name, so marketplaces and clones added as `mablhq/skills` keep
  working.
- Antigravity's `mabl` server signs in with a workspace API key instead of
  OAuth. Antigravity's browser sign-in for remote MCP servers does not complete
  against the hosted server, so the plugin prompts for the key when enabled and
  sends it as `x-api-key`.
- `README.md` now presents one recommended install per client that delivers the
  skills and the MCP servers together. Setting up the MCP server on its own and
  `gh skill install` are still documented, collapsed under each client's
  "Manual setup" section rather than presented as peer install paths.
- The README's Codex section starts with the Codex plugin directory, and says
  that version connects only the hosted `mabl` server, so installing from this
  repo is still the way to get the two local Chrome servers.
- The README states each skill's MCP requirements correctly:
  `mabl-test-coverage-design` uses `chrome-devtools` only, and
  `mabl-test-impact` uses the hosted `mabl` server only.
- `gemini-extension.json` joins the manifest version lockstep, so its version
  moves from 1.0.3 (which tracked the docs and registry listing) to the plugin's
  version.
### Security
- `SECURITY.md` rewritten: its scope now covers the skills as well as the
  hosted server, and it discloses that the plugin configures two local MCP
  servers that run `chrome-devtools-mcp` via `npx`.

## [1.16.1] - 2026-12-21
### Changed
- Pinned `chrome-devtools-mcp` moves from `1.16.0` to `1.17.0`.
- Pinned `@mablhq/mabl-cli` moves from `2.157.19` to `2.158.17`.

## [1.16.0] - 2026-12-15
### Added
- Google Antigravity plugin. Install the `plugins/mabl` folder into Antigravity to get all
  the mabl skills and the three MCP servers, with OAuth sign-in to the hosted `mabl` server.

### Changed
- Every `SKILL.md` body now fits in 24,000 bytes, the most Antigravity loads. Lookup
  material moved into each skill's `references/` folder, with a pointer where it is needed:
  `mabl-test-impact`, `mabl-version-compare`, `mabl-test-coverage-design`,
  `mabl-test-authoring` (the `--test-information` fields), and `mabl-debug` (the
  `list-steps` field table). The steps and rules stay in `SKILL.md`.
- The descriptions of `mabl-debug`, `mabl-init`, `mabl-test-edit`, and
  `mabl-version-compare` say what each skill is not for, so it doesn't fire on a request
  another skill owns.
- `mabl-test-impact` shows the test URL in its run-plan example as `viewTestUrl` instead of
  a link to a file that doesn't exist.

## [1.15.7] - 2026-12-14
### Changed
- Pinned `chrome-devtools-mcp` moves from `1.15.0` to `1.16.0`.
- Pinned `@mablhq/mabl-cli` moves from `2.156.4` to `2.157.19`.

## [1.15.6] - 2026-12-08
### Changed
- `mabl-test-edit` says what to do when mabl holds a save for approval: show the user what
  changes, as before and after, with the approval link, then stop. Before, an agent could
  leave the link in a subagent's output where nobody read it, or answer an approval with a
  message.

## [1.15.5] - 2026-12-07
### Changed
- The skills and the branch merge status now call mabl's default branch `main`, matching the
  mabl CLI. `master` still works everywhere a branch is passed; it is the name mabl stores.

## [1.15.4] - 2026-12-07
### Changed
- Pinned `chrome-devtools-mcp` moves from `1.14.0` to `1.15.0`.
- Pinned `@mablhq/mabl-cli` moves from `2.154.2` to `2.156.4`.

## [1.15.3] - 2026-12-01
### Changed
- When the chosen workspace has no applications or environments, `mabl-init` offers to create
  them: it asks for an app name, an environment name and the URL, repeats them back, and on a
  yes creates them and carries on with setup. When apps and environments exist but none has a
  URL, it offers to add one. Before, it stopped and sent you to mabl to set them up.

## [1.15.2] - 2026-11-30
### Changed
- Pinned `chrome-devtools-mcp` moves from `1.13.0` to `1.14.0`.
- Pinned `@mablhq/mabl-cli` moves from `2.153.1` to `2.154.2`.

## [1.15.1] - 2026-11-23
### Changed
- Pinned `chrome-devtools-mcp` moves from `1.12.0` to `1.13.0`.
- Pinned `@mablhq/mabl-cli` moves from `2.144.10` to `2.153.1`.

## [1.15.0] - 2026-11-18
### Changed
- The mabl MCP server retired its authoring-only session tools (`mabl_authoring_status`,
  `get_mabl_authoring_steps`, `mabl_authoring_answer`, `mabl_authoring_list`,
  `list_authoring_sessions`, `mabl_authoring_plan`, `mabl_authoring_merge`). `mabl-init` and
  `mabl-test-edit` now track authoring sessions with `get_agent_session` and answer their
  questions with `send_agent_message`, and the authoring panel in the Claude Code plugin reads
  and answers sessions through the same tools.

## [1.14.0] - 2026-11-13
### Added
- `mabl-playwright-export` moves a mabl browser test into your own Playwright project. The
  mabl CLI translates the test, with locators picked from what mabl learned about your pages.
  The skill then fits the spec to your project's config, login and credentials, writes the
  steps the CLI can't translate where Playwright can express them, and runs the spec on your
  machine until it passes. If repairs stall on a step or run long, it asks you whether to keep
  going. It keeps a list of the steps still left to write, so it or you can pick up an
  unfinished export later, and it never presents a spec it didn't run as verified.

## [1.13.5] - 2026-11-10
### Changed
- `mabl-test-impact` handles an analysis that runs in the background: when `analyze_test_impact`
  returns `done: false`, it polls `get_mabl_test_impact_result` until the result is ready, in CI
  too. In Claude Code, the live view shows that analysis as running until its result arrives.

## [1.13.4] - 2026-11-09
### Fixed
- `mabl-init` now explains why it stopped when it can't reach your mabl account. If the
  `mabl` MCP server isn't connected, it says how to add it or sign in to it, and links the free
  trial for anyone without an account. Other errors, like a timeout, are reported as they are,
  not as a sign-in problem.

## [1.13.3] - 2026-11-09
### Changed
- Pinned `@mablhq/mabl-cli` moves from `2.143.1` to `2.144.10`.

## [1.13.2] - 2026-11-02
### Changed
- Pinned `chrome-devtools-mcp` moves from `1.10.1` to `1.12.0`.
- Pinned `@mablhq/mabl-cli` moves from `2.136.25` to `2.143.1`.

## [1.13.1] - 2026-10-27
### Changed
- The README now lists exactly what the Claude Code live view reads, what its hooks do, which
  mabl MCP tools it calls and programs it runs on its own, and what it sends where. The Claude
  manifest names the privacy policy in `privacyPolicyUrl`. The live view's poll timeout helper is
  rewritten in a form the plugin directory's code check can read. No change in behavior.

## [1.13.0] - 2026-10-14
### Added
- Claude Code only: a test impact analysis that a CI job posted on a pull request now opens in the live view too, when your agent reads that comment (for example with `gh pr view`). Before, only an analysis your agent ran itself showed up. The test impact skill now tells the agent to print that comment in full, so the live view can open it.

## [1.12.0] - 2026-10-06
### Added
- Claude Code only: every passed or failed test run in the live view now has **Re-run**,
  **Debug**, and **Edit**. **Edit** puts a request in your prompt for your agent to edit that
  test, and waits for you to say what to change. Lists of test runs have **All**, **Failed**,
  and **Passed** filters.
### Changed
- Claude Code only: the live mabl view now opens a tab when your agent looks up a deployment,
  plan run, or test run, not only when it starts one. Asking "how did that deployment go?"
  shows its results the same way a deployment your agent started does.

## [1.11.0] - 2026-10-05
### Added
- Claude Code only: a live mabl view inside the terminal. The plugin watches the mabl tools and
  `mabl` CLI commands your agent runs and opens a tab per item: test authoring sessions (with an
  optional live step list, step groups and flows included, and an answer box when the agent asks a
  question), cloud test runs, plan runs, deployments, debug sessions (step tree with the cursor),
  test impact analyses (impacted tests, gaps, and the runs dispatched for them), and branches.
  Buttons open results in the browser or put a follow-up command in your prompt; **Rerun** and the
  answer box act right away. A band above the prompt counts what is running. Two settings in `/config` turn on the live step list and set how
  often it refreshes.

## [1.10.3] - 2026-10-05
### Changed
- Skills install the mabl CLI at an exact version (`@mablhq/mabl-cli@2.136.25`) instead of the
  bare package or `@latest`, so every install runs the same reviewed CLI. The README's MCP
  examples now show `chrome-devtools-mcp@1.10.1`, matching the shipped config.

## [1.10.2] - 2026-10-02
### Changed
- `mabl-test-impact` now looks for an open mabl branch named like your git branch. It uses that
  branch to analyze, run, and list tests by label, and the report's Scope line says which one.
  Without a match it uses master. Before, it used a branch only when the change named one.

## [1.10.1] - 2026-09-30
### Changed
- `mabl-test-impact` CI modes pass the mabl branch to `analyze_test_impact` as `branch` when the
  caller gives one, so tests written or repaired on that branch are analyzed at their branch version.

## [1.10.0] - 2026-09-30
### Added
- A Devin plugin. Install it with `devin plugins install mablhq/skills#plugins/mabl`, or from the Devin
  web app. You get all eight skills and the three MCP servers.
- `mabl-init` knows where Devin keeps its memory file, rules, and skills.

## [1.9.6] - 2026-09-30
### Changed
- The `chrome-for-mabl` and `chrome-devtools` MCP servers now run `chrome-devtools-mcp@1.10.1`
  instead of `@latest`, so every install runs the same reviewed version.
- The README links mabl's privacy policy.

## [1.9.5] - 2026-09-29
### Fixed
- `mabl-test-impact` CI run mode no longer says every kept test logs in as the `credentialsId` in
  `preflight.json`. That is the caller's default login, and the caller decides each test's login.
  It also says what the preflight is before leaning on the term.

## [1.9.4] - 2026-09-23
### Changed
- Skills' `allowed-tools` now also match the tool names Claude Code uses for a plugin install
  (`mcp__plugin_mabl_…`), so a plugin install pre-approves the same tools as a hand-configured
  server. Nothing else about what's pre-approved changes.
- `mabl-test-impact` no longer pre-approves `curl`.
- `mabl-test-impact` requires mabl CLI 2.132.3.

### Fixed
- `mabl-test-impact` no longer claims there is no batch dispatch.
- `mabl-debug` names the mabl MCP tools by their current names, and its command reference drops
  `mabl agent install`, which the CLI no longer offers.
- The README lists all eight skills for `gh skill install` and drops `mabl agent install`.

## [1.9.3] - 2026-09-22
### Changed
- `mabl-test-impact` CI run mode: the unattended-safety step read now says which clicks count as
  writes: the button that starts a run or submits a form does, the one that only opens the dialog
  in front of it does not, and the reader reads past a click before deciding. Reviews of the same
  test had landed on either side of that line.

## [1.9.2] - 2026-09-21
### Added
- `mabl-test-impact` gains a second CI mode. Advisory stays the default — one
  analysis call, nothing dispatched — but a CI job that is configured to run the
  impacted set now has rules of its own in `references/ci-run.md`: assess the
  analysis against the change rather than re-running it, never add a test the
  analysis did not return, screen anything outside the caller's trusted labels by
  reading its steps, and hand what survives to the caller, which dispatches it as
  a single deployment linked back to the analysis session. The agent never holds
  the tool that runs tests in this mode. Unattended dispatch replaces a human
  approval with the caller's policy, so the file is explicit about what that
  policy has to pin — application, environment, credential, preview URL — and
  about the calls the agent must never make.

## [1.9.1] - 2026-09-17
### Fixed
- `mabl-test-edit` now uses the parameter and response field names the mabl MCP
  server actually accepts. Every step-edit example passed `test_id`, `flow_id`,
  `step_index`, `if_match` or `acknowledge_shared`, which the server renamed to
  camelCase and now rejects, so an agent following the skill got an error back
  instead of an edit. Responses moved the same way: `used_by`, `used_by_sample`,
  `version_token`, `blocked_parameters`, `flows_persisted` and `flows_failed`
  are `usedBy`, `usedBySample`, `versionToken`, `blockedParameters`,
  `flowsPersisted` and `flowsFailed`. The concurrency example is the one that
  mattered most — `ifMatch` is optional, so a call written the old way saved
  unconditionally instead of failing. The two edit tools also take the same
  step-operation fields now; only the optional `flowId` that routes a
  test-level edit differs.

## [1.9.0] - 2026-09-10
### Added
- `mabl-test-impact` — the step between green unit tests and opening a PR. Given a
  product-code change, it asks mabl which existing end-to-end tests the change
  reaches, screens each one before anything runs (a test that needs a credential
  nobody granted, or that would start a plan run, waits for a human), runs the safe
  ones with a single canary before fanning out, and hands back a run-plan report
  someone else can read: validated, not run and why, and the coverage gaps it found.
- Reads the analysis as judgment rather than a query result. Absence from the list
  is not proof of coverage, and the report says so instead of implying the change
  is fully covered.
- Coverage gaps come with an offer to author against them through
  `mabl-test-authoring`; it never authors unasked, never edits a test (that is
  `mabl-test-edit`'s job), and never starts a plan run.
- Workspaces without a knowledge graph get search-only results: candidate tests
  from text and semantic search, without impact ranking, and the skill reads them
  as such.
- Needs test impact analysis enabled for the account. The first-run path checks
  that and stops with what to ask mabl for when it is not.

## [1.8.0] - 2026-09-03
### Added
- `mabl-test-edit-verify` — the step after a fix. There are two ways to turn a red
  test green, fix the behaviour or stop checking it, and a passing run cannot
  tell them apart. This skill can: it diffs the test against the version before
  the change first, and lost coverage, a loosened assertion, or a date literal
  fails the verification whatever the run said.
- The diff is delegated to `mabl-version-compare`, and its classes are read as
  reported. A removal it could not resolve is its own verdict — not proof of
  deletion and not proof against it — rather than being rounded into a pass or a
  failure.
- Picks the two versions by branch rather than by arithmetic. Version numbers are
  global to a test, so `N-1` is very often somebody else's edit on an unrelated
  branch, and a diff of the wrong pair comes back clean.
- Runs are isolated by branch and identified by the ids the trigger returns
  rather than by picking the most recent run in the workspace, which eventually
  attributes someone else's execution to your change. A trigger that returns no
  run ids started nothing: an environment binding more than one URL comes back
  with candidate deployments instead, which is a question for the user, not a
  choice to make.
- One clean run settles a consistently failing test; an intermittent one needs
  three, because a single pass is exactly what changing nothing would produce.
- Three outcomes, and the middle one is the point: verified, not verified, and
  verified-but-not-green — a change that demonstrably works but whose run still
  dies somewhere it never touched. Collapsing that into failure is how a working
  fix gets thrown away, and collapsing it into success is worse.
- It never edits and never merges. It reports the state and the evidence; a
  person reads the diff and decides — and it is granted only the four read-and-run
  tools it calls, so the tools that could edit or merge are not on the table.

### Changed
- `mabl-test-authoring` routes its no-weakening gate to `mabl-test-edit-verify`
  instead of diffing versions itself. The rule it enforced — any `Assert*` in
  `removed` is a failed attempt — contradicted the fix it recommends two
  paragraphs earlier, because moving an assertion into the right place renders as
  a removal plus an addition. So did extracting steps into a reusable flow. Both
  burned one of three heal attempts on a correct edit.
- The gate is stated once. `references/validate-and-heal.md` carried a second
  copy of the rule and its recipe; a reference that restates a decision
  `SKILL.md` owns is the copy that goes stale.
- `mabl-compare-versions` is renamed to **`mabl-version-compare`**, matching the
  `mabl-<entity>-<verb>` shape the rest of the skills are moving to. The folder,
  the frontmatter `name` and the README row all move with it. Anything that
  invoked it by its old name, or declared it as a required sibling, has to be
  updated: a skill name is how every surface addresses it, so the old name
  resolves to nothing rather than falling back. The `.mabl/compare/` cache
  path is deliberately unchanged, because other skills read artifacts from it.

## [1.7.0] - 2026-08-27
### Added
- `mabl-compare-versions` — answers "what changed in this test or reusable flow"
  and stops there. It reports the difference as a classification split by whether
  behaviour actually changed: steps added, removed, changed and moved; assertion
  counts per type; strictness moving (an exact match becoming a substring, a value
  emptied, a step disabled); data-binding changes; date literals; description
  rewrites. It requires no other skill and is built to be called by them: the
  verdict is left to whoever holds the intent behind the edit.
- **Two normalization gates run before anything is counted**, because both change
  what the counts mean. `description` and `annotation` are server-rendered and
  drift from the step body, so a version can report many changed steps that
  changed no behaviour. And a step that left its position has six possible
  causes besides deletion.
- **A removed step is never assumed deleted.** It may have moved (matching step
  id), had its id regenerated, been part of a flow-invocation id migration, been
  extracted into a reusable flow, or been **retargeted** — the same requirement
  pointed at a new selector, which changes both the id and the body and so
  matches none of the earlier checks. On real diffs, platform churn presented as
  deletions outnumbered genuine moves several times over.
- **"Deleted" has to be earned, and the residual case is named rather than
  rounded off.** A removal only reports as deleted once the step's type count
  actually dropped, or nothing of that type was added. If the count is flat and a
  same-type step was added, it reports as an **unmatched removal** naming the
  candidate — because a wait that was retargeted from an `<h1>` to its child
  `<span>` is not a wait that was dropped, and the type count says so.
- **The retargeting match is gated on evidence, not on a caveat.** Stripping the
  locator leaves the requirement, but a `Hover` or `Click` strips to nothing at
  all and every presence wait strips alike, so an ungated check would report any
  two steps of those types as the same step retargeted. The match is claimed only
  when what survives carries an author-supplied value; otherwise the removal
  falls through to the unmatched case. A count that cannot distinguish a move
  from a deletion is not allowed to assert that a step survived.
- **A moved step is counted once.** The diff renders a move as a removal plus an
  addition, so the pair is excluded before the add/remove totals are taken and
  the arithmetic has to close, which stops the report claiming one more added
  assertion than it has. The check is on the aggregate, not per type: a step that
  changes type moves one count between two types while appearing in neither
  `added` nor `removed`, so the per-type form raises false alarms on a correct
  diff.
- **The removal evidence is emitted as evidence, and the skill draws the
  conclusion.** Candidate matches come back as lists rather than yes/no, because
  two identically-bodied removals can otherwise both claim the same added step
  and hide a real deletion. Each verdict is reported by the evidence it rests on
  — matched by step id, found inside the new reusable flow, same type with the
  count unchanged — rather than by an internal rule name the reader has no way to
  look up.
- **Extraction into a reusable flow gets its own resolution path**, because it is
  the most destructive-looking change that removes nothing and it produces no
  added step to pair against: the existing step group *becomes* the flow
  reference, keeping its id, so a seven-assertion refactor reports as seven
  removals and one change. Step identity survives extraction, so matching the
  removed ids inside the flow resolves it exactly — provided the flow is read on
  the branch it was created on. Read on the default branch it comes back empty,
  which looks like a confirmed catastrophe rather than a wrong lookup.
- Separates nonfunctional classes the counts hide: regrouping (one added group
  header, children untouched), marker steps, and binding changes that only alter
  representation. Notes the asymmetries — a removed `Echo` is evidence where an
  added one is noise, and a group header embeds its own step count so any change
  inside it churns the header too.
- States what the diff cannot see rather than implying otherwise: who changed it
  (no version carries an author), whether the test is enabled, what a nested flow
  did, and run results. A metadata-only edit creates no version at all.
- States what changed and which way, without a verdict in the vocabulary. An
  assertion going from an exact match to a substring is reported as less strict,
  because that is a fact about the step; whether it was wanted depends on what
  was asked for, which this skill does not know.
- Assertion analysis works by diffing the two step descriptors and reporting
  **every** field that differs, minus a short exclusion list with a stated reason
  per entry: server-rendered commentary, step identity, the execution-inert
  `condition.attribute`, and a field absent versus set to its own default. That
  is complete by construction, so it covers step and condition types this skill
  has never heard of — where any list of fields worth checking, or of ways a test
  can get worse, is only as complete as whoever wrote it.
- Two effects are called out because the field name doesn't reveal them.
  `onFailure` switched to `continue` leaves an assertion that still appears,
  still runs, and stops failing the test. And a prose condition has no operator
  at all — an `ai_prompt` holds its whole requirement in `userPrompt`, `truthy`
  holds none, so both are reported by quoting the texts rather than by ranking.
- Movements off the one defined axis are said plainly instead of forced onto it:
  a positive operator becoming its negation is **inverted**, not looser;
  `AssertStartsWith` ↔ `AssertContains` is **lateral**; a changed target is
  **rescoped**. Anything else is reported with its field and both values and no
  invented rank.
- A description-only change is reclassified, not suppressed: it is reported with
  its step numbers and both texts, and the report says the diff carries no signal
  for whether a person wrote it or the platform regenerated it.
- Captured diffs and the written report go to the CLI's own `.mabl/` cache, and
  the skill guarantees that directory is ignored rather than assuming it: the
  root `.gitignore` entry for `.mabl/` is written by `mabl agent debug`, so in a
  repo where only `compare` has run it is absent. A `.gitignore` of `*` inside
  `.mabl/` covers the tree including itself and edits no tracked file.
- The report gains an **Unclassified** section for real changes that fit no
  class, so nothing is dropped or force-fit — the caller is owed every change,
  not only the ones this skill has a name for.
- Notes two facts about step ids that Gate B depends on: steps written by hand
  through the step-edit tools carry no id at all (agent-authored ones do), and
  `mabl tests export --format json` drops ids entirely — so an export can count
  assertions but never resolve a removal.
- Works over the mabl MCP server or the CLI — the diff is byte-identical on both.
  The MCP lane needs nothing installed, so the CLI prerequisite is marked as the
  CLI lane's alone rather than opening the skill unconditionally. On the CLI-only
  lane the extraction check is corroborated rather than closed: `mabl flows
  export --mabl-branch` does read a flow on a branch, but the export carries no
  step ids, so it shows the flow is non-empty without proving which steps are in
  it. The CLI also cannot date a version or list a flow's versions, so unresolved
  removals are reported as unresolved rather than as deletions.

## [1.6.1] - 2026-08-25
### Changed
- `mabl-test-edit`'s description now fits the 1024-character budget every skill
  matcher reads. It was 1201, and Codex truncates at 1024 mid-word, so the
  boundary clause — that a just-authored test's validation gap is the authoring
  skill's decision, and this skill should take the specifiable fixes it routes
  over because a structured step edit is instant and can't delete anything —
  was being cut off before any matcher saw it. Scope and sibling routing are
  unchanged; one redundant trigger phrase was dropped.
- Every skill that routes you to a sibling skill now checks the sibling is there
  first. A skill can be installed on its own, so "route this to
  `mabl-test-edit`" was a dead end for anyone who installed only the skill they
  were reading. The two places it happens — test authoring to test edit, and
  coverage design to test authoring — now declare it with **Requires
  `<name>`** and say which skill is missing when it isn't there, so you find out
  from the skill rather than from it quietly doing nothing.
- Three places named a sibling skill where nothing actually routes there:
  `mabl-test-coverage-design` explained which Chrome `chrome-for-mabl` attaches
  to by naming the skill that uses it, `mabl-test-edit` compared writing a
  `test_case` to writing one for the authoring skill, and it cited `mabl-init` as
  the source of a saved workspace it reads out of agent memory either way. All
  three now say the thing itself.
- `mabl-test-edit` no longer names mabl's internal feature flags when it explains
  which edit lanes a workspace has. The flag names were never usable: the skill
  says two lines later that an agent can't read a workspace's flags and has to
  judge a lane by whether its tool is in the tool list. What that column was
  really carrying — the lanes are gated **independently**, so one being closed
  tells you nothing about the other — is now said outright, and the observable
  signals (the tool list, the "contact mabl support" error) are unchanged.
- `mabl-debug`'s fix-and-retry cycle no longer tells you to rebuild the mabl CLI
  from a script in a repo you don't have. For an app-code fix the thing to
  rebuild is the app under test, and the reason to start a fresh session is an
  upgraded CLI — both now say so.
- The Cursor install notes no longer promise that the CLI installer will pick up
  `chrome-devtools` later. The caveat that matters is unchanged: `mabl agent
  install cursor` wires up two of the three MCP servers, so add the third by
  hand.
- Four more places described mabl's internals rather than what you can see.
  `mabl-debug` said a payload is absent on "TRA-recovered" runs — the status you
  actually get is `recovered`, from Runtime recovery — and branched its step-id
  guidance on whether a flow has persisted `json_steps` ids, which nothing you
  can run reports; that branch is now the observable one, comparing the two id
  strings before copying. `mabl-test-coverage-design` told you to open a test
  with `get_test_definition`, which is the cloud planner's own tool, not yours;
  it now points at `mabl tests export`. And `mabl-test-edit`'s escape-hatch note
  no longer says "preview flags off".
- Runtime recovery is gone from the skills — the feature, the `recovered` status
  it left behind, and the recovery session id. It's sunset, so explaining it costs
  every reader something to serve the shrinking few opening a run old enough to
  carry it. Nothing is stranded: the triage recipe no longer depends on knowing
  the status list at all. It selects any step that isn't passed or skipped — so it
  still finds a recovered step without naming one — and stops loudly when there's
  nothing to triage, instead of quietly passing an empty step id to three artifact
  calls the way it briefly did.
- The skills validator now has tests, and it needed them: the description budget
  it enforces was passing a 2789-character description clean, because a blank
  line inside a plain scalar ended the measurement instead of folding into it. A
  CRLF checkout also made every valid file report as having no frontmatter. The
  reader moved to `.github/scripts/lib/frontmatter.mjs` so its folding rules can
  be tested without running the validator, and CI runs those tests first.
- The validator no longer trusts a folder name. A skill directory is
  PR-author-controlled on a public repo and its name was compiled straight into a
  pattern, so `evil(((` crashed the run before any finding printed and `(a+)+$`
  backtracked past the six-hour job default. Names are now checked and escaped,
  symlinks and vendored trees are skipped, an empty skills directory fails
  instead of reporting "All 0 skills are valid", and the workflow runs read-only
  with a ten-minute bound.
- "mablscript" is gone from the skills. It named the step format in three places
  where the reader only ever sees the consequence — a `legacy_unsupported` flow
  the structured lanes can't edit, or an export mabl refuses — so those now say
  that instead.

## [1.6.0] - 2026-08-19
### Changed
- `mabl-test-coverage-design` now schedules the fan-out itself instead of
  authoring every test one after another. The copy graph it already builds says
  what each test is waiting for, so the skill reads it as waves: the central
  anchor first, then everything whose parent has landed, and so on. A suite's
  wall-clock becomes the number of waves rather than the number of tests.
  Deciding this is no longer the user's job — "one at a time" and "all at once"
  remain as spoken overrides.
- Wide waves bring their own failure modes, so the skill now bounds them: a wave
  ends once every session in it is terminal, paused on a question, or wedged, and
  a wave that comes back with several failures at once gets re-run one at a time.
  A wave wider than the workspace's concurrent-session cap isn't one of those
  failures — those sessions queue and are admitted as slots free, so the skill
  waits for them instead of relaunching and authoring the same test twice. The
  wait is bounded rather than the session: if the queue is mostly work the suite
  didn't launch, the skill stops waiting, reports those tests as still queued,
  and leaves the sessions running for the user to pick up. Width also provokes
  `skipped` — what a dedupe gate returns when several near-identical intents go
  out together — so the skill calls that out and re-runs the intent alone. Which status is terminal stays `mabl-test-authoring`'s to say.
- Polling a wave now reads each session's own `status` instead of listing the
  workspace. `list --status all` pages through every authoring session the
  workspace has ever run, and it returns neither the created-test id nor a paused
  session's question — the two things the next step needs. `list` keeps its real
  job, sweeping for sessions left waiting on an answer, and gains two more: it's
  how the skill measures how deep the rate-limit queue is, and how it checks
  whether a launch that errored actually created a session before retrying it —
  a blind retry would author the test twice.
- Both skills now say that the short `status` output carries the created-test id
  only for `completed`, `failed`, and `terminated`. A session that stops any
  other way, such as `merged`, needs `--verbose` to report its id, and without it
  a test that was authored looks like one that never got built.
- `mabl-test-authoring` now sorts the session statuses it didn't previously name.
  It no longer gives up on a `rate_limited` session after 20 minutes — that
  status is a queue, not a fault, so the skill keeps polling rather than
  abandoning a run that was still going to start. And `skipped`, `merged`,
  `accepted`, and `closed` are called out as terminal, so a session that already
  stopped no longer reads as an unrecognised status waiting out the wedged clock.

## [1.5.1] - 2026-08-19
### Removed
- `mabl-debug` no longer points at `get_runtime_recovery_session`. Runtime
  recovery is retired and that MCP tool no longer exists, so the skill was
  telling agents to call something that would fail, and describing the tool's
  output as their strongest signal for the fix. Guidance for reading an older
  run that did recover is kept — those runs still carry the `recovered` status,
  and a recovered step is debugged the same way as a failed one. The id table
  also no longer claims `*-as` means Runtime recovery specifically; it is any
  mabl agent session.

## [1.5.0] - 2026-08-19
### Added
- `mabl-test-coverage-design` now plans a **copy graph** before it authors
  anything: it groups the designed tests by the path they walk, authors one
  anchor per group, and has every other test copy from whichever test in its
  own group is closest to it, rather than from the suite's first test. A test
  that only changes the ending of the test before it starts from that one, so
  it inherits the setup that was already worked out. The graph is shown up
  front and recorded in the design doc, and if a source fails to author, the
  tests below it fall back toward their anchor instead of being skipped.
  Because a copy also inherits the step that names the subject the test later
  deletes, the skill now checks that the source generates that name rather
  than hard-coding it.

## [1.4.0] - 2026-08-10
### Fixed
- A cloud authoring session that stops to ask a question no longer strands the
  skill that launched it. `needs_attention` isn't a terminal status, so both
  authoring skills used to poll a session that would never move again while the
  question sat unanswered in the web app. `mabl-test-authoring` now reads the
  pending question and answers it when the answer is something it already
  knows — which credential, app, or environment the intent asked for — and
  surfaces it to you when it isn't, rather than guessing. In
  `mabl-test-coverage-design` this mattered more than it looked: authoring is
  serial, so one unanswered question meant no later test in the suite was ever
  authored. A paused test is now reported with its question instead of quietly
  blocking the fan-out.
- Polling an authoring session no longer runs forever on a status it doesn't
  recognise. A session stuck on the same non-terminal status for 20 minutes is
  reported as wedged, naming the status, rather than being waited on
  indefinitely.

## [1.3.0] - 2026-08-07
### Added
- `mabl-test-coverage-design` now validates the tests it authors instead of
  stopping at the links. Each test is checked against the intent it was built
  from — assertions actually present, actually run, actually passed — and the
  suite is reported in three states: authored + validated, authored but
  unverified (with what didn't match), and authoring failed. One test failing
  validation doesn't stop the others.
- Copying an existing test in `mabl-test-coverage-design`: when the workspace
  already has a test that's nearly the one you need, seed from it and describe
  only what differs, rather than authoring it from scratch. The fan-out step
  makes that choice per test: a test that walks the same path as one already
  authored copies from it — inheriting its assertions and variable setup with
  their trained element finds — and only a test that walks a different path
  falls back to referencing.

### Changed
- `mabl-test-coverage-design` now requires mabl CLI 2.124.30 (was 2.111.0) for
  the commands the validation step uses.

## [1.2.0] - 2026-08-04
### Added
- `mabl-test-edit` skill — change a test that already exists. It routes each
  edit to the cheapest lane that can make it deterministically: metadata
  (rename, labels, enable/disable), structured step edits
  (replace / insert / delete / move, no browser), or a live cloud authoring
  agent when the change needs to look at the running app. Handles shared
  reusable flows (blast-radius review before you commit), branch-aware writes
  with a confirmation before touching the default branch, and honest
  degradation when the authoring preview isn't enabled for the workspace.
- `mabl-test-authoring` now checks the test it built. After a session
  completes it reads the test's steps back and compares them to the intent it
  was given, and reads per-step pass/fail from the validation run the agent
  already reported — so nothing has to be re-run. On a mismatch it offers to fix
  the test, routing to `mabl-test-edit`'s structured-step lane when the edit can
  be named exactly (instant, and it can't delete a step) and only opening a cloud
  session when the fix needs the running app. Either way it diffs the versions
  afterwards, so a fix can't go green by dropping an assertion.

### Fixed
- `mabl-test-authoring` documented the authoring session's status field as
  `status` (it is `sessionStatus`) and implied `createdTestId` meant success.
  A test id is set on failed sessions too, so it never proved anything.

## [1.1.0] - 2026-07-27
### Added
- `mabl-init` skill — one-time project setup that discovers your workspace,
  applications, environments, and credentials over the `mabl` MCP server and
  writes them (with resolved deployment URLs and worked create/run examples)
  into your agent memory file, so later sessions can author and run tests
  without re-explaining the setup. Auto-detects the memory file per client
  (`CLAUDE.md` / `AGENTS.md` / Copilot instructions) and never stores secrets.

## [1.0.2] - 2026-07-15
### Changed
- `mabl-test-coverage-design` now defaults to authoring a suite **serially** —
  the central happy-path test first, then each later test referencing all the
  siblings before it — so the suite converges on one consistent shape.
### Removed
- The `seed` suite-strategy mode. `serial` already is the seed, so the hybrid
  mode was redundant; `parallel` remains for when speed matters more than
  consistency.

## [1.0.1] - 2026-07-10
### Added
- `chrome-devtools` MCP server, so `mabl-test-coverage-design` drives its own
  Chrome instance while exploring an app instead of sharing `chrome-for-mabl`
  (which stays reserved for `mabl-debug`'s attach-to-session use).

## [1.0.0] - 2026-06-29
### Added
- Cursor as a fourth install surface.
- OpenAI Codex as a fifth install surface.
- `mabl-test-coverage-design` skill.
### Fixed
- Stale CLI commands in `mabl-test-authoring`.
- Stale `MABL_API_URL` documentation removed from `mabl-debug`.

## [0.1.0] - 2026-06-22
### Added
- Initial release: `mabl` skills marketplace plugin for Claude Code, with the
  `mabl-debug` and `mabl-test-authoring` skills, the hosted `mabl` MCP server,
  and the `chrome-for-mabl` MCP server.

## Previously, as mabl-mcp-server (docs & registry listing)

These entries come from the separate `mabl-mcp-server` repository, merged in
under `[1.17.0]` above. Their version numbers tracked the public registry listing
([`com.mabl/mcp`](https://registry.modelcontextprotocol.io)) and that
repository's documentation — a different lineage from the plugin versions
above, which is why the numbers overlap.

### 1.0.3
- Published that repository as a Gemini CLI extension
  (`gemini-extension.json` + `GEMINI.md`).

### 1.0.2
- Added public documentation: README with connection instructions, tool
  reference, and authentication guide.
- Published `repository` and documentation `websiteUrl` links to the registry
  listing.

### 1.0.1
- Initial public registry listing for the hosted mabl MCP server
  (`https://mcp.mabl.com`).
