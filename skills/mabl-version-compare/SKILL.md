---
name: mabl-version-compare
description: |
  Report what changed between two versions of a mabl test or reusable flow, or
  between two of them, separating changes that alter behaviour from ones that
  only reorganize: steps added / removed / changed / moved, assertion counts by
  type, strictness (exact match to substring, a check no longer gating), data
  bindings, date literals, and description rewrites. It expands the reusable
  flows each side calls and diffs those too, so an edit inside a shared flow is
  reported, not disclaimed. It states what changed and which way; the caller
  decides if that was wanted. Read-only.
  Fire when someone asks "what changed in this test", "diff these two versions",
  "compare these two tests", "what changed in this flow", "did that edit weaken
  the test", or "what did the heal attempt actually do", with a test id (`*-j`)
  or flow id (`*-f`). Takes the entity as given; it does not search for it.
  Standalone, and built to be called by other skills. Don't use for changing a
  test (mabl-test-edit) or a FAILING run (mabl-debug).
allowed-tools: Bash(mabl --version), Bash(mabl auth info), Bash(mabl auth login --auto), Bash(npm install -g @mablhq/mabl-cli@2.158.17), Bash(mabl tests compare *), Bash(mabl flows compare *), Bash(mabl tests list *), Bash(mkdir -p .mabl/compare), Edit(.mabl/**), Bash(jq *), Read, Write, mcp__mabl__list_mabl_test_versions, mcp__plugin_mabl_mabl__list_mabl_test_versions, mcp__mabl__compare_mabl_test_versions, mcp__plugin_mabl_mabl__compare_mabl_test_versions, mcp__mabl__list_mabl_flow_versions, mcp__plugin_mabl_mabl__list_mabl_flow_versions, mcp__mabl__compare_mabl_flow_versions, mcp__plugin_mabl_mabl__compare_mabl_flow_versions, mcp__mabl__get_mabl_flow_steps, mcp__plugin_mabl_mabl__get_mabl_flow_steps, mcp__mabl__get_mabl_test_steps, mcp__plugin_mabl_mabl__get_mabl_test_steps, mcp__mabl__list_mabl_tests, mcp__plugin_mabl_mabl__list_mabl_tests
---

# mabl compare versions

Two versions of a test — or of a reusable flow — differ. This skill says **how**
they differ, in terms someone can act on. It does not say whether the difference
is good.

That split is the point. A diff is a fact; the verdict needs the intent, and the
intent lives with whoever asked for the change. So the output is a classification
and a set of counts — never an approval, a rejection, or a score.

The caller is owed two things, and they are the whole contract:

- **Completeness.** Every change is stated, whether or not this skill can put it
  on a named axis. An unrecognized change is reported as unclassified, never
  dropped and never forced into a class that nearly fits.
- **Fidelity.** What is stated is what actually changed. That is what the two
  normalization gates are for — the caller should never have to sift churn.

**Comparing a test includes the flows it calls.** An `EvaluateFlow` step names a
flow; it does not carry the flow's steps, so a diff that stops at the test reads an
edit inside a shared flow as no change at all. That is a completeness failure,
not a scope choice. Expansion is part of the default comparison: step 4
enumerates the flows on both sides and diffs them, using the same payload, the
same gates, and the same classes as the test itself.

**The input is a test id or a flow id.** This skill takes the entity as given and
resolves what it needs from it. It does not search for the entity, and it cannot
tell you who made a change — no version carries an author. If someone needs an
entity found first, that is a different question.

Every grant here is read-only. Nothing edits, restores, re-runs, or merges.

## Two lanes

| | mabl MCP server | mabl CLI |
|---|---|---|
| Diff a test | `compare_mabl_test_versions` | `mabl tests compare --output json` |
| Diff a flow | `compare_mabl_flow_versions` | `mabl flows compare --output json` |
| Test version list | `list_mabl_test_versions` — **carries `created_time`** | `mabl tests versions` — version and branch only |
| Flow version list | `list_mabl_flow_versions` — **carries `created_time`**, and `branch` filters it | **no such command** |
| Read a flow's steps on a branch | `get_mabl_flow_steps` | `mabl flows export --mabl-branch` — but **without step ids** |
| Read a flow's steps at a **version** | neither tool does it directly — diff `<*-f>:<N-1>` against `<*-f>:<N>` and read the target side | same |

**The diff itself is identical on both lanes** — same engine, byte-for-byte the
same JSON — so classification applies either way. **The MCP lane is open when
`compare_mabl_test_versions` is in your tool list**, and MCP alone is enough for
everything here.

The CLI lane is narrower: it cannot date a version or list a flow's versions, its
flow export carries no step ids (extraction is corroborated, not confirmed, and an
unproven removal is never a deletion), and flow expansion degrades to naming each
flow as **not expanded** with the reason. Never substitute a diff of the flows'
latest versions, and never build a flow comparison on `mabl tests export <id>:<N>`
— it inlines each flow's *current latest*. **If you are on the CLI lane, read
`references/lanes.md` before step 1.**

Say which lane you used.

## Prerequisites

**The MCP lane needs nothing installed.** If `compare_mabl_test_versions` is in
your tool list, skip this section — everything below is the CLI lane's
requirement, and running it buys an MCP-only agent nothing.

For the CLI lane:

```bash
# Check the mabl CLI is installed and recent enough; install/upgrade if not
MIN_MABL_CLI_VERSION=2.119.0
command -v mabl >/dev/null 2>&1 || npm install -g @mablhq/mabl-cli@2.158.17
[ "$(printf '%s\n%s' "$MIN_MABL_CLI_VERSION" "$(mabl --version)" | sort -V | head -1)" = "$MIN_MABL_CLI_VERSION" ] || npm install -g @mablhq/mabl-cli@2.158.17

mabl auth login --auto   # one-time OAuth in browser — required before any command
mabl auth info           # verify you're logged in and the token hasn't expired
```

**Probe for the command, don't trust the version.** These shipped together, so a
version check can pass on a build that predates them:

```bash
mabl tests compare --help 2>&1 | grep -qw -- --output \
  || echo "This mabl CLI cannot produce a structured diff — 'mabl tests compare --output json' is missing. Upgrade: npm install -g @mablhq/mabl-cli@2.158.17"
```

If the probe fails and the MCP lane is closed too, say so and stop.

## 1. Pick the two references

A reference is `<id>` or `<id>:<N>`, and the difference is the easiest thing here
to get wrong.

**`<id>:<N>` is a specific version, and it is branch-independent.** Version
numbers are global per entity, so a version created on a feature branch resolves
from either lane with no branch parameter.

**A bare `<id>` is the *global latest* version — which may live on a branch.** It
is *not* "latest on main".

| Want | Use | Not |
|---|---|---|
| What did the last edit do? | `<id>:<N-1>` → `<id>:<N>` | `<id>:<N-1>` → `<id>` — the bare side may be a branch version you didn't mean |
| What changed since it last passed? | `<id>:<last-good>` → `<id>:<N>` | |
| How does our copy differ from theirs? | `<id-a>` → `<id-b>` | |

**Name both versions explicitly.** One extra call removes the whole class of
error. `compare` rejects **literally identical** argument strings, but not `<id>`
vs `<id>:<N>` resolving to the same version — that returns an all-`unchanged`
diff, indistinguishable from "nothing changed".

List versions with `list_mabl_test_versions({ testId: "<*-j>" })` (add `branch`
for one branch). It returns, newest first, `version`, `is_latest`,
`created_on_branch`, `created_time` (Unix epoch milliseconds), and a usually
absent `change_description`. **Keep `created_on_branch`** — the extraction check
reads a flow on the branch it was created on — and **keep `created_time`**, which
step 4 resolves flow versions against. CLI list details: `references/lanes.md`.

## 2. Get the diff

```
compare_mabl_test_versions({ source_test_id: "<*-j>:4", target_test_id: "<*-j>:5" })
```

On the CLI lane, capture `mabl tests compare <source> <target> --output json` to
`.mabl/compare/<id>-<a>-<b>.json`, and first write `*` to `.mabl/.gitignore` so
nothing shows in `git status`; the exact commands are in `references/lanes.md`.
Diffs are large and the MCP response often overflows to a file, so **work the
diff with the `jq` recipes in `references/reading-the-diff.md`** on either lane.

Each side is a **single-key object keyed by step type**, carrying the step's `id`
when it has one. **A step may carry no `id`**; where ids are absent the removal
evidence degrades to a body comparison, which cannot tell a move from a
delete-plus-identical-add. Say which you used. Exports drop step ids entirely, so
they are the wrong surface for this work.

**If either reference fails to resolve, report the comparison as *not run*** —
never substitute a single-version export and call it a diff.

## 3. Normalize before you count

Both gates run **before** classification. Skipping them produces wrong, confident numbers.

### Strip commentary, then re-compare

**`description` and `annotation` are server-rendered and drift from the step
body.** For every `changed` step: **drop `description` and `annotation` from both
sides and re-compare.** Identical remainder ⇒ commentary only. Count it separately
and never fold it into "steps changed".

**Separate is not silent.** A changed description is a reported change — name the
step numbers and both texts.

- **Never quote a description as evidence.** A description can disagree with its
  own step's body, and this is generated fresh, not legacy drift.
- **You cannot tell an authored description edit from renderer churn.** Report the
  change and say the diff carries no signal for which it was.
- **An all-zeros summary is a finding, once the source reference is ruled out.**
  "A version was created and it changed no steps" is real and common, usually a
  branch operation or a metadata save.
- **A test's version 0 on the source side is the reference to distrust.**
  For a test created through `create_mabl_test`, `<*-j>:0` against `<*-j>:1`
  can return `changed: 0` with **both sides rendering the version-1 body**, and
  `get_mabl_test_steps` at `:0` returns the version-1 steps as well. A flow's
  version 0 does not behave this way. Where the source is a test's version 0 and
  the summary is all zeros, report the comparison as ungrounded rather than as no
  change, and offer a later pair.

### A removed step is not a deleted step

`removed` at test level means *left this position*, and deletion is only one of
its causes. Work them in order and stop at the first that matches:

| Evidence, in this order | Verdict |
|---|---|
| The removed step's `id` appears on an `added` step | **moved** — matched by step id |
| Bodies match with `id`, `description`, `annotation` excluded | **id regenerated** — matched by identical body; platform churn |
| Removed and added `EvaluateFlow` share a `flow.invariant_id`, and their `config` matches | **flow re-id**, matched by flow id: a migration, not a change |
| Removed and added `EvaluateFlow` share a `flow.invariant_id`, and their `config` differs | **flow invocation changed**, and functional: the flow is untouched, what the caller asks of it is not |
| A target-side `EvaluateFlow` contains the removed step | **extracted** — found inside the new reusable flow; see below |
| The removed `EvaluateFlow`'s `flow.invariant_id` is on no target-side `EvaluateFlow` | **flow dropped**, and settled: the test stopped calling that flow, which is functional |
| Residue matches once commentary **and** find/target are stripped, **and** that residue carries an author-supplied value | **retargeted** — same requirement, different selector |
| The type's count dropped, or nothing of that type was added | **deleted** |
| Nothing matched, count flat, a same-type step was added | **unmatched removal** — name the candidate |

**Order is load-bearing.** Address the rows by their evidence, never by position —
inserting one renumbers the rest. **Name the method you used** — a body or
`flow.invariant_id` match is weaker than an id match. **Check `config` before
claiming a re-id**, and claim **retargeted** only when the residue holds an
author-supplied value. **"Deleted" has to be earned**: count the type on both
sides first. **Before working this ladder, read "The removal ladder" in
`references/classification.md`** — why each row sits where it is and which
residue fields count.

### The extraction case, and the trap in it

Extraction is the most destructive-looking change that removes nothing, and it
produces **no added step**: the existing `StepGroup` *becomes* the
`EvaluateFlow`, keeping its id. Signature: **`removed: N`, `added: 0`, one
`changed` step whose type became `EvaluateFlow`** — so the id, body, flow-id and
residue matches all fail, and every removal falls through unless you read inside
the flow.

Take `flow.invariant_id` from any target-side `EvaluateFlow`, get its branch from
`list_mabl_flow_versions`, then read it **on that branch**. Ids survive
extraction, so the match is exact. Recipes: `references/reading-the-diff.md`,
"Was it extracted into a reusable flow?".

**Pass the branch.** `get_mabl_flow_steps` takes a bare invariant id and defaults
to main, so a flow created on an agent-edit branch reads back `step_count: 0` —
indistinguishable from the steps having been deleted into an empty flow. The one
check here that does not fail safe.

No flow-read lane? Report those removals **unresolved**, never deleted.

## 4. Expand the flows

An `EvaluateFlow` step names a flow by bare `flow.invariant_id`. It carries neither
the flow's steps nor a flow version, so this step is where a change made inside a
shared flow becomes visible. **Read `references/flow-expansion.md` before starting
this step**; it holds the evidence, the version-list traps, and the read routes.

### A test version does not pin a flow version

**Nothing in a test version records which flow version it used**, so the two flow
versions to diff are *chosen*, not looked up. **Resolve each flow to the newest
version created at or before that test version's `created_time`**, using
`list_mabl_flow_versions({ flowId: "<*-f>" })`.

Quote this wherever a flow was expanded, in the report and in the reply, in these
words:

> Flow versions are not pinned. A test version names each flow by bare invariant
> id, so nothing records which flow version it ran. The flow versions compared
> here are the newest created at or before each test version's `created_time`.
> That is an inference from timestamps, not a stored snapshot, and a given run
> may have resolved a different version.

### Enumerate, resolve, diff

1. **Enumerate** `flow.invariant_id` from every `EvaluateFlow` in the diff, per
   side: source side from `removed`, `changed`, `unchanged` (`.from`); target side
   from `added`, `changed`, `unchanged` (`.to // .from`). Recipe:
   `references/reading-the-diff.md`, "Enumerating the flows on each side". Do not
   enumerate from `get_mabl_test_steps`'s `flows` array or a `detail: "compact"`
   read — neither names the reusable flows. Where `flow.invariant_id` is missing
   and `flow.name` is present, that inline flow's body is already in the diff:
   classify those steps in place and say so.
2. **Deduplicate.** Diff a flow called several times once, and attribute the
   result to every call site.
3. **A flow on one side only is a functional change.** Different
   `flow.invariant_id`s on a removed and an added `EvaluateFlow` are a swap, not a
   re-id. Report it as structure, then what each flow holds.
4. **Resolve** each side's version over the **unfiltered** version list — a
   branch filter silently drops undated versions. Report the resolved version's
   `created_on_branch` and flag it when it differs from the test version's branch.
   **Both sides resolving to the same version is the common case**, and it is an
   answer: name the version, say the flow did not change, and still read its steps
   at that version to recurse.
5. **Diff** with `compare_mabl_flow_versions({ source_flow_id: "<*-f>:3",
   target_flow_id: "<*-f>:4" })` (CLI: `mabl flows compare`). **A flow diff is the
   same object as a test diff**, so apply both normalization gates, the removal
   ladder, every class, the absent-default table, and the counting rules unchanged.
   Do not invent a second vocabulary for flows. Capture each diff to
   `.mabl/compare/`.
6. **The call site changes too.** A `config` change on an `EvaluateFlow`
   (`parameters`, `iterations`, `role`) is functional, but absent against its
   explicit default (`iteration_type: "none"`, `role: "normal"`) is churn. The
   meaning of each field is in `references/flow-expansion.md`.

**The structural flow needs no expansion.** The `structural` flow
`get_mabl_test_steps` reports *is* the test's own steps, already in the test diff.
Expansion means the reusable flows the test calls.

### Flows inside flows

A flow can call a flow, and `compare_mabl_flow_versions` does not expand nested
flows, so expansion is this skill's job at every level. **Enumerate a flow's
nested flows from its steps at the resolved version, never from its diff** — a
flow unchanged on both sides has no diff, and a nested flow changes independently
of its parent. Resolution is against the **test version's** `created_time` at
every depth. The routes for reading a flow at version `N` are in
`references/flow-expansion.md`, "Reading one flow version".

**The test is depth 0 and the flows it calls directly are depth 1. Expand through
depth 3, and refuse anything at depth 4.** Also **stop on a flow id already
expanded on this path**, which closes a cycle; cycles are reachable. At either
stop, list the flows left unexpanded by id and say which stop you hit. Report the
depth you actually reached rather than implying you went all the way down.

## 5. Classify

Report the primary split first, then the detail. Two tiers, applied identically to
the test and to every flow. **Before classifying, read
`references/classification.md`** for both class tables, the field exclusions, the
absent-default table, and the direction vocabulary.

- **Nonfunctional** — commentary rewrite, identity churn, reordering across
  markers only, extraction / inlining, regrouping, marker (`Echo`) steps, binding
  representation.
- **Functional** — coverage added or deleted, resequencing, unmatched removal,
  strictness, retargeting, data binding, date literal, conditional added, flow
  called / dropped, flow invocation changed, flow internals changed.

Rules that decide the class:

- **A move is not automatically nonfunctional.** An effective step crossing
  another effective step is resequencing, which is functional.
- **Removed `Echo`s are evidence**, not noise — report the direction. A group
  header embeds its step count, so expect one churned header per affected group.
- **Report every field that differs** between the two full descriptors, excluding
  only `description`, `annotation`, `id`, `condition.attribute`, and absent ↔ its
  explicit default. Never work from a list of fields worth checking.
- **Name any `onFailure` move.** `continue` means the assertion no longer fails the
  test.
- **Quote prose conditions verbatim** (`userPrompt`, `criteria`, `metaPrompt`);
  they have no operator and no axis.
- **State direction as a fact.** The one axis is **exact match → substring →
  existence**; say "less strict" or "more strict" and name both states. Anything
  off that axis is stated plainly (inverted, lateral, rescoped, …), never forced
  onto it.
- **Count assertions by type key beginning with `Assert`, plus
  `AccessibilityCheck`.** `WaitUntil`, `If`, and `ElseIf` are not assertions
  despite sharing the condition shape.

### What this diff cannot see

Say these rather than implying they were covered:

- **Who changed it.** No version carries an author, on either lane.
- **Whether the test is enabled.** `compare` diffs steps; a test disabled
  wholesale looks identical. Read `enabled` from `list_mabl_tests`. A
  metadata-only edit creates no version at all, so a test can be "edited today"
  with its newest version months old and nothing for `compare` to show.
- **Which flow version each side actually used.** Step 4 reconstructs it from
  `created_time`; a run need not have used it.
- **What a flow held below the depth you expanded.** Name the flows you stopped at.
- **Which steps fell inside an added `If`.** Groups are flattened, so an added
  conditional tells you the branch exists, not what it wraps.
- **Run results.** This is a definition diff. A step changed; it never says the
  change is what broke the run.

## 6. Report

Write to `.mabl/compare/<id>-<source>-<target>.md`, then reply. **Before writing,
read `references/output-format.md`** for what each section and the reply carry.

Sections, in order: **Compared**, **Behavioural summary** (test and flows as
separate pairs), **Nonfunctional**, **Functional**, **Flows** (the verbatim
flow-version caveat at its head), **Unclassified**, **Unresolved**, **Not
covered**.

- **Every number counts steps**, a step in two classes is counted once under the
  more consequential, and each headline must equal the sum of the class counts
  below it.
- **Omit empty sections**, in the file and the reply alike. No "Unresolved: none",
  no zero rows, no heading with nothing under it.
- **Reconcile before printing.** Exclude id-matched (moved) pairs from added and
  removed counts, then assert in aggregate that `added == net + removed` — **not
  per type**, since a `changed` step can change type. A mismatch is a reporting
  bug: find it. Recipe: `references/reading-the-diff.md`.
- **The reply is terse; the report is complete.** Never summarize away an
  Unresolved or Not-covered caveat, the verbatim flow-version caveat, or the id of
  a flow left unexpanded. A functional change inside a flow gets its own reply
  line, prefixed with the flow and version pair.

**No verdict, no score, no recommendation to restore or re-edit** — and no
valence in the vocabulary either. Say what moved and which way; whether it was
wanted is the caller's call.

## Comparing a flow on its own

When the *input* is a flow id, this is the whole job; when it is a test id, step 4
has already done it for every flow the test calls. Same reference forms, same
JSON, same steps 3, 5, and 6.

```
list_mabl_flow_versions({ flowId: "<*-f>" })
compare_mabl_flow_versions({ source_flow_id: "<*-f>:57", target_flow_id: "<*-f>:58" })
```

- **Two flow versions are pinned when you name them**, so a flow-to-flow
  comparison carries none of step 4's resolution caveat.
- **Flow version numbers are discoverable only on the MCP lane**; without it,
  compare two flow ids and say the versions weren't available.
- **A shared flow's blast radius is not the test you started from.** Say which
  flow changed and note the reach; `list_mabl_tests_using_flow` enumerates
  callers and this skill doesn't call it for you.
- **A flow read defaults to main.** Pass the branch from `created_on_branch`.

## Boundaries

Two things this skill never does. It doesn't change a test — not a step, a label,
the enabled flag, or a restore. And it doesn't open a failing run: it diffs
definitions, so it can say a step changed but never that the change broke a run.
When one of those is what's needed, say so and stop.

**Not doing a rollback is not the same as not enabling one.** The report names
both versions as integers and every change between them, which is exactly what
`restore_mabl_test` / `mabl tests restore` takes as an argument. Hand over the
version number and what changed; the decision and the command are theirs.

**This skill stands alone and requires no other.** It is also built to be called:
when the caller holds the intent behind the edit, this classification is its
input, and the judgment of whether the edit was right stays with them.

## Additional resources

- `references/reading-the-diff.md` — the JSON field by field, jq recipes for
  every gate and class, the flow recipes step 4 needs, and the traps that make a
  naive count wrong.
- `references/lanes.md` — what the CLI lane can and cannot do, version-list
  fields, and the capture and `.gitignore` commands.
- `references/flow-expansion.md` — why flow versions are not pinned, enumeration
  traps, version-list traps, reading a flow at one version, `config` fields, and
  nesting.
- `references/classification.md` — the removal-ladder rationale, both class
  tables, field exclusions and absent defaults, and the direction vocabulary.
- `references/output-format.md` — what each section of the file and the reply
  carries.
