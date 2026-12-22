# Flow expansion in detail

The evidence and edge cases behind step 4 of `SKILL.md`. That step owns the order of work and the
rules; this is what you need while doing it. jq recipes live in `reading-the-diff.md`.

## Why a test version does not pin a flow version

An `EvaluateFlow` descriptor holds `{actionCode, description, flow, id}`, plus
`config` when the caller configured one. It names a flow. It carries neither the
flow's steps nor a flow version.

On a reference to a saved flow, `flow` carries one key, `invariant_id`, and the step
schema (`mabl-schema://step/EvaluateFlow`) says of it: "The variant suffix ':N'
is not accepted — pass the bare invariant id only." A test version references
each flow by bare id. **Nothing in a test version records which flow version it
used**; which one applies is resolved when the flow is read or run.

Two corroborations, because a negative claim is worth more than one look. First,
the `EvaluateFlow` schema carries no version property in either of its two `flow`
shapes. Second, a version-scoped read of a test does not produce version-scoped
flows: `mabl tests export <id>:<N>` pins the test's own steps to version `N` and
still inlines each nested flow **at that flow's current latest**. That was caught
here by matching an inlined step's text against the flow's history — a v72 export
carried wording introduced by a flow version created weeks later.

## Enumerating: routes that look right and are not

- **`get_mabl_test_steps`'s `flows` array is not the enumeration.** On the test
  checked here it came back `flow_count: 1`, holding only the `structural` flow;
  the reusable flows the test invokes were not in it, at either version read.
  Enumerate from the `EvaluateFlow` steps instead, which holds either way.
- **`detail: "compact"` drops `flow.invariant_id` outright.** The step returns as
  `EvaluateFlow` with no `flow` key at all, so a compact read cannot name a single
  flow. Use the diff, or `detail: "full"`.

**Inline flows.** The schema's other `flow` form is an inline definition,
`{name, parameters}`, whose steps ride on the `EvaluateFlow` step itself and which
carries no `invariant_id` at all. None appeared in what was read here, so there is
no example to describe, but keying on `invariant_id` skips it without a word.

**A flow swap is not a re-id.** A removed and an added `EvaluateFlow` carrying
*different* `flow.invariant_id`s is one flow swapped for another. The removal
ladder's flow re-id row does not fire on it: that row matches on a *shared*
`invariant_id`. Report what each flow holds — the one that left and the one that
arrived — so the caller can see what coverage moved with them.

## The flow version list

```
list_mabl_flow_versions({ flowId: "<*-f>" })
```

Same shape as the test list, newest first: `version`, `is_latest`,
`created_on_branch`, `created_time` (**Unix epoch milliseconds**). Both version
lists report `created_time` on the same clock, so the comparison is arithmetic.

- **`created_on_branch` is absent on old versions, and a branch filter drops
  them.** Versions predating branching carry only `version`, `is_latest` and
  `created_time`. Asking `list_mabl_flow_versions({ branch: "main" })` for one
  flow here returned 4 of its 11 versions: it dropped the versions created on
  other branches, as asked, and also every undated version, which was not asked.
  Nothing in the response says anything was dropped. Resolve over the
  **unfiltered** list. A test version on one branch and a flow version on another
  never coexisted, and saying so is better than hiding it behind a filter.
- **Version numbers are global per flow**, so `<*-f>:<N>` is branch-independent,
  exactly like a test reference.
- **A busy flow's history is long** — 355 versions on one of the flows here. Ask
  for the list once per flow and resolve from what you have.

## Diffing a flow

```
compare_mabl_flow_versions({ source_flow_id: "<*-f>:3", target_flow_id: "<*-f>:4" })
```

```bash
mabl flows compare <*-f>:3 <*-f>:4 --output json > .mabl/compare/<flow>-<a>-<b>.json
```

**A flow diff is the same object as a test diff**: a `summary` plus a `steps`
array of `{operation, stepNumber, from, to}`, each side a single-key object keyed
by step type carrying the full descriptor.

**Flow diffs are large** — every `unchanged` step carries its full descriptor, and
you are now fetching one per flow. Capture each to `.mabl/compare/` and work it
with `jq` rather than holding them all at once.

## Reading one flow version

**Reading one flow version on its own is not available.** `get_mabl_flow_steps`
takes a bare invariant id and refuses a versioned one outright: passing `<*-f>:3`
errors with *"contains a variant suffix (\":N\"). Pass the bare invariant id"*. It
returns the latest on a branch, plus a `version_token` that is an opaque string
and not a version number. To see what a flow held at version `N`, diff
`<*-f>:<N-1>` against `<*-f>:<N>` and read the target side (`.to // .from`,
skipping `removed`). Where `N` is 0 there is no earlier version: fall back to
`get_mabl_flow_steps` and say the steps shown are the latest, not the resolved
version. **A flow read defaults to main**, so pass the branch from
`created_on_branch`.

Reading a flow's steps at a resolved version `N`:

| Case | Route |
|---|---|
| `N` is the flow's latest | `get_mabl_flow_steps` returns that version |
| `N > 0` | diff `<*-f>:<N-1>` against `<*-f>:<N>` and read the target side (`.to // .from`, skipping `removed`) |
| `N` is 0 and not the latest | diff `<*-f>:0` against `<*-f>:1` and read the **source** side (`.from`, skipping `added`) |

## The call site: `config`

`config` on an `EvaluateFlow` is how the caller drives the flow, and it moves
independently of the flow's own steps:

| `config` field | What a change means |
|---|---|
| `parameters` | different values passed in, read inside the flow as `{{@flow.<name>}}` |
| `iterations` | the flow now runs a different number of times, or over a different collection. `iteration_type` is one of `fixed`, `variable`, `list`, `elements`, `variable_array`, `condition`, `none` |
| `role` | `teardown` runs the flow at the end of the test even after an earlier step failed; `normal` does not |

`config` is absent when nothing was configured, and it arrives inside the full
descriptor like any other field, so the "report every field that differs" rule
already finds it. This table is for saying what it means once found.

Apply the absent-default rule here too. Absent says no overrides and no
iteration, and `role` defaults to `normal`, so absent against an explicit
`iteration_type: "none"` or `role: "normal"` is serialization churn. Absent
against anything else is a real change.

## The structural flow

`get_mabl_test_steps` reports a test's own steps as a `structural` flow with its
own `-f` id, and it is tempting to treat that as another flow to expand. Don't.
The test-level diff **is** that flow's steps: the structural flow's `step_count`
and the step count the test diff covers are the same number, checked here on two
different version pairs. Its id is not stable across a test's life either — the
test checked here reported one structural flow id at version 72 and a different
one at version 79 — so there is nothing to map a test version onto.

## Nested flows

A flow can call a flow. `create_mabl_flow` accepts an `EvaluateFlow` step among
its `steps`, `get_mabl_flow_steps` reads it back unchanged, and the step appears
in a flow diff under the same type name it carries in a test. Nesting is a shape
to handle, not a hypothetical. `compare_mabl_flow_versions` states that it
compares nested flows as `EvaluateFlow` steps and does not expand them, so the
expansion is this skill's job at every level, not only the first.

A flow that resolves to the same version on both sides has no diff at all, so
enumerating from diffs stops dead there and never reads the flows it calls. A
nested flow changes independently of its parent, so that omission drops real
behavioural changes and reports zero with no sign anything was skipped.

The depth and cycle bounds are load-bearing: the authoring surface accepts a flow
that calls back into one of its own callers, with no error and no warning, so a
cycle is reachable and an unbounded walk does not terminate.
