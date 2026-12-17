# Validating each authored test, and reporting the suite

Mechanics for step 9 of `SKILL.md`'s workflow and its **Validating each authored
test** section. Read that first — this is the detail behind it, not a separate
workflow.

## Why validate at all

`sessionStatus: completed` means the agent finished, not that it built the test
you asked for. It can miss an assertion the intent called for, assert on
something adjacent, or go green because it never checked the thing that
mattered. Across a fan-out this compounds: five confident links, and nobody has
looked at any of them. So validate each test against **the intent you authored
it from** — you already have that text, no need to write it down anywhere.

## Probe the CLI once, before the loop

First confirm once, before the loop, that this CLI can validate at all. Probe
for the flag rather than trusting the version — these commands shipped
together, so a version check can pass on a build that predates them, and you'd
rather learn that once than N times:

```bash
# Match --step as a whole word: a plain substring search also matches the
# older --step-run-id flag, so it would pass on a CLI that can't do this.
mabl agent debug artifact --help 2>&1 | grep -qE '(^|[[:space:]])--step([[:space:]]|$)' \
  || echo "This mabl CLI cannot validate authored tests — 'mabl agent debug artifact --step' is missing. Upgrade: npm install -g @mablhq/mabl-cli@2.157.19"
```

If that prints the warning, stop validating and report every authored test as
**unverified**, naming the missing capability once for the whole suite. Don't
re-run the tests instead — that answers a different question.

## Per test, two checks

**Does it contain what you asked for?** Export it and read the steps back.
Each step is a single-key object keyed by its step type, so assertions are the
keys starting with `Assert`:

```bash
mabl tests export <createdTestId> --format json --file /tmp/built-<createdTestId>.json
jq '[.. | objects | keys[] | select(startswith("Assert"))] | length' /tmp/built-<createdTestId>.json
```

Compare that count with the assertions the intent lists — one per changed value
after a round trip. Fewer means a value goes unchecked: name it, and the test is
not validated. The actions the intent asked for must be present too. **Zero
assertions is always a failure**, whatever the run reported. (`mabl tests
export` writes a file and prints nothing; it refuses default and performance
tests — if it refuses, say so and validate behavior only.)

**Did it run, and pass for the right reason?** Use the run the agent already
reported — don't fire a new one:

```bash
mabl agent debug steps <reportedTestRunId> --all --output json
```

Match steps by their `description`, never by position — the trace lists only
leaf steps while the export is a tree, so the third assertion in the export is
not `index: 3` in the trace for any test with a flow or step group. Then check
every assertion step is `passed` and **not `skipped`** (a skipped assertion is
a test that proved nothing while looking green), and that every assertion you
found in the export shows up in the trace. If you can't line the two up, the
test is **unverified** — say so rather than guessing.

To see what the browser actually showed on a step you doubt:

```bash
mabl agent debug artifact screenshot <reportedTestRunId> --step <index>
```

`--step` takes the trace's `index`, not the outline number in `description`.

**`reportedTestRunId` absent means unverified**, full stop — nothing proved the
test works. Don't fall back to `mabl tests run-cloud`; a fresh run answers a
different question than the validation the agent performed.

## Report the suite in three states

One test's validation failing must not abort the others — same degrade-gracefully
stance as authoring. Validate them all, then report every test in exactly one
state:

| State | Means | Report |
|---|---|---|
| **Authored + validated** | assertions present, ran, passed for the right reason | `createdTestId` + `viewTestUrl` |
| **Authored, not validated** | test exists but the check failed or couldn't run — missing assertion, skipped assertion, no `reportedTestRunId`, steps that wouldn't line up | id + url + **what specifically didn't match** |
| **Authoring failed** | no usable test — `initiate` never returned a session, `sessionStatus` `failed`/`terminated`/`skipped`, wedged on one status, paused on a question you couldn't answer, or still queued when you stopped waiting | what failed, so the run is resumable. For a pause, the question verbatim and the session id — that one is resumable by answering it. For one still queued, say so plainly — nothing failed and it may yet author itself, so give the id and let the user re-read it later. Also name the subject pattern it may have created and never torn down: a wide wave can strand one per unfinished session, in a live workspace |

**Authoring failed** is shorthand for "no usable test to hand over", not "something
errored" — a test still sitting in the queue belongs there too, and the row says
which it was. That three-state report is the deliverable. Never collapse the
middle state into the first: "authored" and "verified" are different claims, and a suite
that quietly reports unverified tests as done is the exact failure this step
exists to prevent.
