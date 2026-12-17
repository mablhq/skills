# Fanning out: waves, reference blocks, copies, and the copy graph

Mechanics for step 8 of `SKILL.md`'s workflow — **Suite strategy**, **How a test
references another**, **Referencing vs copying**, and **The copy graph**. Read
those first — the rules live there; this is the detail behind them, not a
separate workflow.

## Waiting on a rate-limited wave

**`rate_limited` is a queue, not a failure, and a wide wave is what fills it.**
The workspace caps how many authoring sessions run at once, so a wave wider than
that cap doesn't fail — the extra sessions queue and are admitted in launch order
as slots free. A wide wave can therefore sit in `rate_limited` far longer than 20
minutes and still be working: it is not wedged, and it must never be re-launched
or you author that test twice in a live workspace.

The queue is first-come-first-served, so work that starts after your sessions
can't push them back, and a slot frees on its own even when whatever holds it is
stuck — that's what makes waiting the right move rather than a gamble. What the
queue won't tell you is how long: a `rate_limited` session's `status` is one
word, no position and no estimate. So read the depth once instead of guessing —
`mabl agent authoring list --status rate_limited` is filtered, so it stays as
small as the stranded sweep — and compare it to your own wave. If most of that
backlog is sessions you didn't launch, you're queued behind someone else's work,
and past about 30 minutes there **stop waiting rather than stop the session**:
report those tests as *queued, not yet started*, leave the sessions running, and
let the user pick them up the way they would a pause. Bound the wait, never the
session. Terminating one to reclaim a slot throws away a test that was about to
run, and polling forever reports nothing at all — the one outcome worse than a
short suite.

## Polling a wave

Poll a wave's sessions together on the same 30–60s cycle: one
`status --session-id` per session still open, read off the run's ledger (*The
copy graph* in `SKILL.md`). That's N small reads a tick — non-verbose `status` is
a single line of JSON — and it's the only call that carries what you need next:
`createdTestId`, `viewTestUrl`, `reportedTestRunId`, and a pause's `question` +
`loopNumber`. **Non-verbose fills in those ids only for `completed`, `failed`,
and `terminated`**, so when a session stops any other way — `merged`, or a
terminal word you don't recognise — re-read it once with `--verbose` before you
write it off. The ids are there; the short output just doesn't carry them, and
without them a test you did author reports as a test that never got built. Drop
each session from the poll set as it stops; when the set is empty, launch the next
wave.

Don't reach for `mabl agent authoring list --status all` to save those calls:
with no status filter it pages through every authoring session the workspace has
ever run, so a single read can dwarf a whole wave of `status` reads and it still
carries none of those fields. `list` earns its place in the stranded sweep,
where the `needs_attention` filter is what keeps it small.

Each cloud authoring run takes 5–20 min, so the suite's wall-clock tracks the
number of waves rather than the number of tests — a wave wider than the
workspace's cap costs more than one run, but still far less than authoring its
tests one after another.

## When a launch fails

Launching a wave is one `initiate` per test, and each can fail on its own — a
wave of six is six chances to end up holding five sessions and a test you stopped
tracking. Confirm every launch returned a session id before you start polling.
Retry a failed launch once, alone — but **look before you relaunch**. A failed
`initiate` doesn't prove nothing was created: a timeout or a dropped response can
leave a session running whose id you never got, and a launch carries no
idempotency key the way an `answer` does. So check first, with the same filtered
reads as above — `mabl agent authoring list --status queued` and `--status
rate_limited`. A session that shows up there seconds after your failed launch
**is** that test: take its id and poll it. Retry only when neither shows one.
Retrying blind is the same double-author `rate_limited` forbids, reached from the
other side. If the retry fails too, that test is **authoring failed** with no
session to resume, and anything parented to it re-parents by the rule in *The
copy graph*.

## The reference block

The planning agent has no structured "reference test" parameter — it reads
references from the **intent text** and fetches them itself. To reference one or
more existing tests (siblings you just authored, or existing team tests), append
this block to that test's `--intent` (new session) or `--changes` (follow-up),
verbatim except the IDs:

```
[Reference test context]
The following tests are related references. Use get_test_definition to study
them and match their flows, structure, and conventions. Trust that structure:
start from it and change or add only the steps that make THIS test different.
Reference test IDs: <testId1>, <testId2>
```

The planner calls `get_test_definition` on each ID and studies the real test
definition — the same mechanism the mabl web app's "Add reference tests" uses.

## Copying

A reference says *"match this test's conventions."* A copy says *"start from
this test's actual steps."* They solve different problems and both apply
at once:

| | Reference block | Copy |
|---|---|---|
| What the planner does | studies N tests, plans fresh steps | plans a **diff** against one test's real steps |
| Good for | consistency across a suite | a new test that repeats an existing one's steps |
| How many | several | exactly one source |

Don't let reusable flows talk you out of it. It is tempting to reason "login and
navigation are already flows, so there's nothing to inherit" — export the test
you'd copy from (`mabl tests export <testId> --format json --file
/tmp/source.json`) and count. The flows cover the walking about; the steps
*between* them are inline, and they are the ones you actually want:

- the variable setup that names and shapes the subject
  (`Generate a string "editapp-{{digit:6}}"` → `appName`)
- every assertion, with its trained element find and its exact wording — the
  `GenAI Assert` phrasings especially
- the waits and one-off clicks that no flow owns

Re-authoring those means the agent rediscovers the same elements and reinvents
the same phrasings, slower and weaker each time. A copy inherits them and you
edit the few that differ.

When the rule says copy, say it plainly in the `--intent`, naming the
test and its id:

```
Start from an exact copy of the "Guest Checkout" test (<testId>), then change
only the payment step to use PayPal. Keep every other step and assertion as-is.
```

The planner resolves that to a structured copy on the test information, and the
authoring agent imports the source's real steps — with their trained element
finds — instead of re-deriving them. That is both faster and closer to the
original than re-authoring from a reference. The source test is only read; it
is never modified.

**It changes the strategy calculus.** A copy-seeded test skips most of the
exploration an authoring run does, so it lands much faster than a normal
5–20 minute run. That is what makes a wide wave cheap: the first anchor pays
the full exploration cost, and most of what follows is a diff against
something that already works.

If the workspace's planner doesn't support copying yet, nothing breaks — it
just plans the test normally from the intent text, and the reference block is
still doing its job. The copy graph still decides the order and the
reference blocks in that case; only the copying degrades.

## Choosing a source in the copy graph

**Closest means the source you'd keep whole.** If you'd be telling the planner to
remove steps the source added, pick an earlier test in the group instead.
"Change the payment step to PayPal" is a good diff; "change the payment step, drop
the coupon step, and restore the original assertion" means you copied from a
cousin, not an ancestor.

**The anchor stays in the reference block even when you copy from a sibling.**
Copies chained off copies drift, and nothing else holds the group to one shape:
the closest sibling gives you the short diff, the anchor gives you the shape.

**A chain costs a wave, and you take the cost.** When the closest source is
itself a copy, that test lands one wave later than if it copied the anchor. Don't
rewrite the graph to flatten it: the sibling was chosen because it saves real
edits, and one more wave is cheaper than a copy that arrives needing half its
inherited steps replaced. Width is what the graph gives you, not something to
engineer into it.

## A worked copy graph

A five-behavior edit form plus two list checks is two groups: two cold runs and
five copies, instead of seven cold runs — and three waves instead of seven
sessions end to end.

| | Test | Copies from | Wave |
|---|---|---|---|
| 1 | save persists — the central promise | nothing — it's this group's anchor | 1 |
| 2 | loads pre-populated | 1 | 2 |
| 3 | required field blocks save | 1 | 2 |
| 4 | cancel discards changes | 3 — it already leaves the form dirty | 3 |
| 5 | the avatar picker works | 1 — it needs the clean save path | 2 |
| 6 | expected row present | nothing — it's the second group's anchor | 2 |
| 7 | filter narrows the list | 6 | 3 |

Test 4 is the whole point: 3 already clears the required field, so 4 inherits the
dirty form and changes only the ending, where starting from the anchor would mean
re-deriving that setup — and the extra wave that costs is the trade rule 2
already made. Test 6 is the anchor exception — nothing in its group
precedes it, so it copies from nothing and references test 1. That reference is
what puts it in wave 2 rather than in wave 1 beside test 1; it does not wait for
the rest of test 1's group.

## Why the rules are shaped this way

Rationale behind rules `SKILL.md` states briefly.

**Pauses.** Count a pause as still-running instead and the wave never ends, which
ends the suite there.

**Never guess to unblock the fan-out.** The pressure to guess is highest here,
because guessing appears to rescue N tests at once. A wrong credential authors
that test against the wrong account and the graph carries it: everything that
copies from it *transitively*, plus anything that references it, since a
reference block tells the planner to start from that test's structure. For the
wave-1 anchor that is the whole suite — every other test descends from it by a
copy or a reference. A short suite is the cheaper outcome.

**The stranded sweep.** `--status needs_attention` is the command's default
status, so the flag is just being explicit. Answering one session with another
test's credential authors against the wrong thing — the same mistake the
grounded rule prevents, reached from the other side.

**`skipped`.** One terminal status is worth naming, because width is what
provokes it: `sessionStatus: skipped` means the agent chose not to do the work,
and near-identical intents launched together are what make a dedupe gate match.

**Width failures.** Losing a test to width is not an acceptable outcome; the
graph doesn't change, only how many sessions you hold open at once.

**Degrade gracefully.** These runs are slow, and can fail, time out, or pause to
ask a question. No session decides the fate of the tests below it.

**Capping sibling references at the closest.** "Most recent" stops meaning
anything once a whole wave lands at once, and closest is what you wanted anyway:
the planner fetches every ID with `get_test_definition`, and siblings off to the
side cost a fetch each without adding shape or steps.

**Anchors reference the first anchor.** That's the diverging-path case: a group's
own anchor can't copy from that test, but it can still match its conventions. An
anchor would only copy if it really walked another group's path, in which case it
wasn't a separate group. "Anchor" is this skill's existing word for the test a
suite builds on, except a suite spanning two paths has two of them.

**Shared subject names.** A copy inherits the source's variable setup, and that
setup is what the fail-closed teardown rule deletes by exact name. A generator
(`Generate a string "editapp-{{digit:6}}"`) is safe; a literal is not — every
copy would then delete the *same* subject in a live workspace. Waves make that
more than a downstream problem: siblings that copy the same source go out
**together**, so a shared literal means one test deletes the subject another is
still asserting on, mid-run. The failures read like product bugs and the deletion
is real. The name has to be unique per run, so check the anchor's setup before
the first wide wave, not just each copy's.
