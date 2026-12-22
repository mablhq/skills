# Dispatching local runs: the headless parallel recipe

Read this before dispatching a wave. **Choosing a mechanism**, **What the canary catches**, **Long
runs and the wave budget**, and the **canary** section apply to any dispatch, cloud or local;
everything else is the local-CLI path — the defaults that mislead, a worked dispatch script, and
how to read the exit codes it produces. **Diagnosing a failure in detail**, at the end, is for after
a run fails. A bold section name refers to `SKILL.md` unless this file has a section of that name.

`SKILL.md`'s **Run it** carries the rules you must not break (canary before fan-out; pin the whole
target; split the set by band; capture every status). This file is how to implement them. The
commands are worked examples against the flags that exist today; `mabl tests run --help` on your
installed CLI is authoritative over any of them.

## Choosing a mechanism

| Goal | Mechanism | What you get back |
|---|---|---|
| Validate **uncommitted local changes** | `mabl` CLI `tests run` against a local server | Pass/fail via the **exit code** (no JSON) |
| Machine-readable results on **deployed** code | `run_mabl_test_cloud` | `journey_run` ids you poll with `get_mabl_test_run` |
| A human wants to **watch** a local run | `run_mabl_test_local` | A **launcher link to hand the person** — and nothing else: no status, logs, or pass/fail |
| Running **inside CI**, advisory | `analyze_test_impact` (and `get_mabl_test_impact_result` to poll it) only, no run tools | The impacted list and the gaps, in the job output or a PR comment; nothing dispatched (`references/ci-advisory.md`) |
| Running **inside CI**, dispatching | `analyze_test_impact`, then one `trigger_mabl_deployment` with `testIds` and `impactSessionId` | A deployment event on the Deployments page, running the assessed set under plan `<event>-selection` and linked to the analysis (`references/ci-run.md`) |
| **CI without an agent** | `mabl tests impact -a <application-id> --change-description-file <file> -o markdown` (CLI ≥ 2.132.3) | The same advisory markdown, rendered by the CLI; advisory, exit 0 on any completed analysis |

The second row is the environment-honesty point made concrete; the third is a structural dead end
for this workflow, not a limitation to work around, which leaves the CLI as the **only** mechanism
giving you pass/fail for local changes. **CI ships in two modes, and advisory is the default** —
a job dispatches only when its own configuration says to, and then under the caller's policy rather
than a human's approval (`references/report.md`, **Running in CI**).

**Four rules for a local CLI dispatch**, whatever script you end up with:

- **Pin the whole target before dispatch** — url, credentials, environment, *and* the reporting
  workspace, passed explicitly to every run — because the credential decides which account
  receives writes, the resolved-target header only reaches a log *after* that run began, and the
  CLI keeps its own workspace setting the MCP server never reads (**Scope the call**).
- **Default to serial locally.** The local runner binds a fixed local port, so concurrent local
  runs contend for it and the loser dies with `EADDRINUSE` before executing a step — a race, so it
  reads like a flaky test.
- **Split the set by band** whenever you run more than one at a time: read-only in a small pool
  (2–4), contained and explicitly approved tests serially. **A candidate whose side effects you
  couldn't establish goes in neither list until a human approves it by id** — serial protects the
  other tests from it, not the account.
- **Capture each exit code immediately** into a per-dispatch results file. `tests run` has no JSON
  output, so the exit code is the only pass/fail signal — and any command you append after it,
  even an `echo`, *becomes* the status.

## What the canary catches

**Dispatch exactly one test, read what comes back, and only then run the rest.** Pick a cheap
candidate you expect to pass, **and pick it from the read-only band** — the canary exists to catch
a wrong target, and a wrong target plus a contained canary is exactly the write you were trying
not to make. If the read-only band is empty, a contained canary is a question for the user first —
the one place a contained test does not auto-dispatch. Three failure modes surface in that one
run, and each otherwise costs you the whole wave:

- **A wrong target.** The mis-resolved triple from **Scope the call** shows up on run one instead
  of run eighteen.
- **A missing credential.** `run_mabl_test_cloud` warns that a test was trained with a credential
  none was supplied for — but only in the response, one run *after* it mattered.
- **A build that never deployed.** A cloud run exercises whatever is deployed to the target
  environment, which is not necessarily the commit you believe you're validating. **Verify the
  artifact, not the workflow conclusion** — a merge can report green with every image-publishing
  job skipped, so a passing pipeline is not evidence that a build exists. The evidence is the
  deployed build's identity, from wherever your pipeline records it, checked to contain your
  change. The run's `execution_runtime_version` is the mabl runtime, not your application's build.

Then read the receipt that the target you pinned is the target you got. A cloud run returns
`resolvedBinding` in the `run_mabl_test_cloud` response (url, deployment, credential, link-agent,
per run); a CLI run prints the `URL:`/`Environment:`/`Credentials:` header instead. Same purpose,
two different artifacts — don't go looking for one in the other's output. The canary command and
its empty-band guard are under **Dispatch one before you dispatch twenty** below.

## Long runs and the wave budget

A cloud run past ~4 minutes is normal, but it serializes everything queued behind it. Choose one
of three and say which: **keep polling** (the default while runs are still completing),
**inspect** the in-flight run, or **cancel** — and cancelling takes approval, since a cancelled
run has already consumed capacity and leaves a partial record behind.

**Put a wall-clock budget on the wave, not just on a run.** With ~4-minute runs and a set
that can hit the result ceiling, "keep polling" has no natural end. Set a
budget before you start; when it runs out, stop dispatching, report what completed, and mark the
remainder `not run · timed out`. A timed-out wave is an incomplete validation on exactly the same
terms as an approval-gated one (**Report the validation**), not a passing one with fewer rows.

## CLI defaults that will fool you

- `tests run` has **no JSON output** — the exit code is the only pass/fail signal, so capture it
  immediately; a wrapper's own last command can mask it.
- **`--headless` defaults to `false`**, so a run you assumed was headless opens a visible browser
  window, once per test. Pass it explicitly.
- **`--allow-billable-features` defaults to `false`**, so a test whose coverage lives in GenAI
  assertions fails at that step with a message naming the flag — a red that means neither "wrong
  target" nor "interesting test," and a terrible canary. Such a test is not in the unattended local
  wave, and the flag is never yours to add (`SKILL.md`, **Hard gates**); a site note that permits
  it goes on the `mabl` command lines below.
- **Every test runs at its main version unless you say otherwise.** `tests run` takes
  `--mabl-branch`; without it a candidate authored on your mabl branch runs the version from before
  the change. The recipe carries the branch on every dispatch when `MABL_BRANCH` is set, and a test
  with no edits on that branch still runs its main version, so setting it costs nothing for the
  rest of the wave.
- The CLI runs its own test set **sequentially**. For real parallelism, fan out one process per test,
  not one CLI invocation with many.
- **The artifacts directory is not your failure forensics.** The runner prints an artifacts path on
  startup and logs `Capture state of application after test` on the way down, so the directory looks
  like it should hold something; on a failing local run it does not. Plan to diagnose from the console
  output. Don't confuse it with `agent debug artifact`, a genuinely rich per-step forensic store keyed
  to a cloud test-run id, which a local run never produces.
- **The runner binds a fixed local port, so local parallelism is a race.** Two concurrent local runs
  contend for it and the loser exits on `EADDRINUSE: address already in use :::8000` — a Node listen
  failure, before any step executes — and `tests run` exposes no flag to move it. Because it is a race
  rather than a hard conflict, a fan-out can succeed twice and fail the third time, which is the worst
  shape: an intermittent infrastructure error inside a parallel dispatch looks exactly like a flaky
  test. **Run local tests serially unless you have confirmed your CLI version doesn't share that
  port**, and if you do fan out, grep the logs for `EADDRINUSE` before reading any failure as a
  regression.

## Check your userland before trusting the script

The script below runs as one compound command outside the skill's pre-approved `allowed-tools`, so it
asks for approval once. It is a worked example, not a drop-in tool: it was authored against BSD `xargs`, `date`
and `sed`, and the GNU versions differ in exactly the places it is careful about — GNU `xargs` runs
once on empty input where BSD does not, and GNU exits 123 where BSD exits 1. Check which userland you
have rather than inferring it from the OS, since Homebrew `findutils` or `coreutils` ahead of
`/usr/bin` makes a macOS machine behave the GNU way: `xargs --version` answers it in one line, GNU
printing a version banner and BSD erroring out. Adapt the script to what you find, and verify the
adaptation on a case you know should fail before trusting a green result from it.

## Dispatch one before you dispatch twenty

`SKILL.md`'s **Canary** requires one ahead of any fan-out. It is the same command you are about to run
N times, with the target you are about to pin.

**Take the canary out of `READ_ONLY`, not out of the whole set.** The canary is a dispatch like any
other, so it obeys the same bands — and a "cheap candidate you expect to pass" chosen without that
constraint tends to be a create-and-delete test with a high quality score, which is a write you never
approved, made *before* the approval prompt exists. If the read-only band is empty, a contained canary
is an ask, not a fallback you take yourself. Set up `RUN_DIR` before the canary so its log and exit
code land in the same ledger as everything else, and pop it from the pool afterward so it doesn't run
twice.

```bash
# One dispatch directory for the whole wave, canary included. Keep it OUTSIDE any
# repo you might commit from; a relative path lands wherever you are standing.
export RUN_DIR="${TMPDIR:-/tmp}/test-impact-run-$(date +%Y%m%d-%H%M%S)-$$"
mkdir -p "$RUN_DIR"                                  # before the canary, not after

# An empty read-only band is an ask, not a dispatch: `${READ_ONLY[@]:0:1}` on an
# empty array expands to nothing and runs `--id ""`, which misreads as a bad target.
# The exports and band arrays come from **The recipe** below; define them first, then run this.
[ ${#READ_ONLY[@]} -gt 0 ] || { echo "read-only band is empty — a contained canary is an ask, not a dispatch" >&2; exit 2; }
CANARY="${READ_ONLY[@]:0:1}"                         # slice, not [0]: zsh arrays start at 1
READ_ONLY=( "${READ_ONLY[@]:1}" )                    # pop it so it can't run twice

# Flags a site note permits go on this command line and the recipe's; the skill adds none itself.
mabl tests run --id "$CANARY" --headless --url "$MABL_URL" \
  --credentials-id "$MABL_CRED" --environment-id "$MABL_ENV" \
  --workspace-id "$MABL_WS" ${MABL_BRANCH:+--mabl-branch "$MABL_BRANCH"} \
  > "$RUN_DIR/canary-$CANARY.log" 2>&1
s=$?; echo "$CANARY exit=$s (canary)" >> "$RUN_DIR/results.txt"
[ "$s" -ne 0 ] && { echo "canary failed — fix the target before fanning out" >&2; exit "$s"; }
```

Read three things out of the canary before you continue:

- **The resolved target** — the `URL:`/`Environment:`/`Credentials:` header for a CLI canary,
  `resolvedBinding` in the `run_mabl_test_cloud` response for a cloud one. This is the last moment
  reading it is cheap: it only reaches a log *after* a run has begun, so in a twenty-test fan-out it
  reports a wrong target twenty times too late.
- **Whether it passed at all.** Choosing a candidate you expect to pass is what makes a red canary
  mean *the target is wrong* rather than *this test is interesting*.
- **For cloud dispatches, what actually got deployed.** A cloud run exercises whatever is deployed to
  the target environment, not your working tree, and a merge can report green with every
  image-publishing job skipped, so the pipeline's own verdict proves nothing about which artifact
  exists.

A canary costs one run. The wave behind it costs N — and a mis-targeted wave costs N plus the hours
spent working out that its failures were environment artifacts.

## The recipe

```bash
# Pin the WHOLE target before dispatch and export it, so every worker inherits one.
# Credentials decide which account receives writes, and the resolved-target header
# only reaches a log after that run began. Note the scheme: a dev server serving
# HTTPS with a local self-signed certificate won't answer on http:// at all.
export MABL_URL="https://<registered-local-origin>:PORT" MABL_CRED=<credentials-id> MABL_ENV=<environment-id>

# Pin the reporting workspace to the SAME one the impact analysis ran against: the
# CLI keeps its own workspace setting the MCP server never reads, so the two can
# disagree and your run records land somewhere you won't think to look. This scopes
# REPORTING only -- the credential still decides where the browser operates.
export MABL_WS=<workspace-id>

# The mabl branch from the preflight, if any; empty on main.
# When set, every dispatch passes --mabl-branch, so a candidate authored on that
# branch runs its branch version instead of the main version that predates the
# change (SKILL.md, Preflight). Tests with no edits on it run main regardless.
export MABL_BRANCH=''   # the preflight's mabl branch, single-quoted

# Screened ids, split by side-effect band (SKILL.md, Side-effect bands). Only three
# lists exist because only three things are dispatchable: read-only, contained, and
# whatever a human approved BY ID. A shared-state or unverified candidate nobody
# approved belongs in no variable here -- it is reported as pending approval, not
# run serially as a compromise. One quoted id per element: several ids inside one
# pair of quotes is a legal one-element array that dispatches as a single malformed
# --id. A candidate with no run history is banded by reading its steps like any
# other, so it belongs in whichever list its steps put it in.
READ_ONLY=( "<id-1>" "<id-2>" )                      # confirmed to only read
CONTAINED=( "<id-1>" "<id-2>" )                      # teardown you verified — serial; EMPTY when the change is itself destructive (Side-effect bands override): those ids go to the ask
APPROVED=(  "<id-1>" "<id-2>" )                      # approved individually, BY ID

# RUN_DIR was set and created by the canary step above — reuse it so the canary's
# result sits in the same ledger as the wave it gated. One directory per dispatch:
# the results file is appended to, and re-running after a fix is the normal path, so
# a shared directory records the same test as both failing and passing.
: "${RUN_DIR:?run the canary step first, or set RUN_DIR yourself}"

agg=0                                        # not `status`: read-only in zsh

# Read-only tests. PARALLEL defaults to 1 because the local runner binds a fixed
# port and concurrent runs race for it; raise it only after confirming yours
# doesn't, and keep it low even then. Guard the empty case: `printf` with no
# arguments still sends one blank line down the pipe, which GNU xargs runs as an
# empty --id.
if [ ${#READ_ONLY[@]} -gt 0 ]; then
  printf '%s\n' "${READ_ONLY[@]}" | xargs -P "${PARALLEL:-1}" -I{} sh -c \
    'mabl tests run --id "$1" --headless --url "$MABL_URL" \
       --credentials-id "$MABL_CRED" --environment-id "$MABL_ENV" \
       --workspace-id "$MABL_WS" ${MABL_BRANCH:+--mabl-branch "$MABL_BRANCH"} \
       > "$RUN_DIR/run-$1.log" 2>&1
     s=$?; echo "$1 exit=$s" >> "$RUN_DIR/results.txt"; exit $s' _ {}
  agg=$?
fi

# Everything that writes: one at a time, so they cannot collide with each other.
# Note what is NOT in this loop — anything still awaiting approval.
for t in "${CONTAINED[@]}" "${APPROVED[@]}"; do
  mabl tests run --id "$t" --headless --url "$MABL_URL" \
    --credentials-id "$MABL_CRED" --environment-id "$MABL_ENV" \
    --workspace-id "$MABL_WS" ${MABL_BRANCH:+--mabl-branch "$MABL_BRANCH"} \
    > "$RUN_DIR/run-$t.log" 2>&1
  # Assign $? immediately: any command after it, even an echo, becomes the status.
  s=$?; echo "$t exit=$s" >> "$RUN_DIR/results.txt"
  [ "$s" -ne 0 ] && agg=$s
done

printf 'aggregate exit = %s (logs and results in %s)\n' "$agg" "$RUN_DIR" >&2
exit "$agg"                                  # in a script; drop when running by hand
```

(`--credentials-id` and `--creds` are aliases for the same option, as are `--environment-id` and
`--env`; the long forms are spelled out here for readability.)

## Reading the aggregate

Read the aggregate as a flag, not as a code. `xargs` reports only *that* some child failed, collapsing
it to a single value — 1 with BSD, 123 with GNU — so the parallel half cannot hand back the failing
test's own exit code, while the serial half does. That is why every status also goes to
`$RUN_DIR/results.txt`: the aggregate answers "do I need to look," and the results file answers "at
which test, with what code." Keep that file per-dispatch, as the recipe does — it is appended to, and
you will re-run after a fix, so pointing two dispatches at one file leaves the same test recorded as
both failing and passing, and a record that says both is worse than no record.

## Diagnosing a failure in detail

**Get the evidence before you form a theory.** The exit code tells you *that* a test failed; the
console output tells you *what* failed. A failing run prints each step with a dot-notation
position, the failure text, and — decisive here — the enclosing flow:

```
3.1.16. Assert the 'Saved addresses' button ID is 'account-addresses'.
[ERROR] Test failed: Assertion failed: The assertion target was not found.
[ERROR] Failure running Flow in 00:01:03: Account - Sign in
```

Capture that output per test; `--artifacts-dir` is not where to look for it. **But read the
failing step before you conclude anything from the flow name.** A shared flow is shared precisely
because it exercises shared UI, so it is also the most likely place for your change to surface
first: if your diff renamed that button's id, the sign-in flow is not incidental — it is the flow
that caught you. Ask what the failing step *targets* (a selector, id, label, text, route) and
whether your diff touched that thing; only when the answer is no does the flow name tell you the
run died short of your change.

**Then sort the failure**, because the right next action differs completely by cause:

| Cause | The tell |
|---|---|
| **Died in shared setup, never reached your change** | The failing step is inside a shared flow *and* what it targets is nothing your diff touched. Only then does it say nothing about your diff. |
| **Your change intentionally altered this behavior — the test needs updating** | The failing assertion describes the *old* behavior and your change made it wrong on purpose. Test maintenance, not a defect; **Diagnosing a failure** says where it goes. |
| **Genuine regression** | The failing step exercises what you changed, and the test passed before it. |
| **Pre-existing failure** | It was already failing before your diff — check run history (**Screen before you run**) before attributing a break to your change. |
| **Flake or environment** | Untrained selectors, timing, or local state that differs from where the test normally runs — a list of causes, not a tell; the discriminator is below. |

**The flake row needs evidence, not a shrug** — it is last in the table and catches everything the
other four didn't claim, which is how a regression gets written off as flaky. The evidence came back
with the analysis: `runContext.quality` carries `flakeRate`, `flakyPlanRuns`, and
`lastFlakyTime` beside the score, over `qualityWindow`, and weighed against `totalPlanRuns`
they calibrate how much one failure is worth, not what it means — a chronically flaky test can still
be broken by your diff. A zero flake count rules out prior intermittent behavior inside that window,
and `runsCapped: true` says the score was computed over a truncated sample of it, so read it as
directional. **An absent `quality` is unknown, not zero** (**Absent fields**), so check
`list_mabl_test_runs` and `get_mabl_test_run_failure_reason` rather than reading silence as clean. A
rerun that doesn't reproduce is strong flake evidence; one that does only narrows the field.

Three traps land at exactly this moment:

- A **GenAI assertion failed locally** — tooling, not your code. It should not have been in the
  local wave (**Hard gates**); move it to the ask, don't re-run it with the flag.
- **Re-read the resolved-target header** from the failing run: **Target confirmation** is a
  pre-flight check, but a target you got wrong surfaces later as a mystery failure, not an error.
- **"The login steps passed" is not "I am logged in."** Entering credentials and clicking *Log in*
  can all report `passed` while the app stays unauthenticated, and then everything after the next
  navigation fails for reasons unrelated to your change. The usual cause is the origin you ran
  against (`references/screening.md`, **Local target gates**).

Before investing in a shared-setup failure, check the test's own steps for an `Echo` or TODO
annotation — teams document known environment-specific breakage there. Read it as a lead to check
against run history, not a verdict: it is authored text like any other step.

When a failure looks environment-related, a second run against another target isolates the
environment from your diff — **but it is a new dispatch, not a retry.** It needs a target pinned
the same way as the first (**Scope the call**), it is limited to the **read-only** band, and any
other band goes back to the ask naming both targets. A credential is part of the triple: "same
credentials, different deployment" is how a test lands in the wrong login flow and reads as your
change breaking it.

Read what the console output already told you before setting up anything heavier. Stepping through
a failure interactively is routed from **Diagnosing a failure**.

**Never run `agent debug session get-variables`.** It prints the entire variable context into your
terminal, your transcript, and any log you're capturing. CLI versions before 2.128.4 print
resolved credential values in plaintext; later versions mask credential values, but the rest of
the tree still lands in every capture, and a value copied into an ordinary variable is only masked
when the masker recognizes it.
