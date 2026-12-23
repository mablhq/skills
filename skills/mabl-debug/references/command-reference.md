# mabl Debug Command Reference

For the per-flag definition of every `mabl agent debug` subcommand, run
`mabl agent debug command-list` (or `mabl agent debug <group>
command-list` for a subtree). Pass `--output yaml` for a human-readable
form. Use `mabl agent debug <subcommand> --help` for yargs' formatted
text help on a specific command.

Below: artifact shape and common runtime errors.

---

## debug steps — output shape

`mabl agent debug steps <jr-id>` emits a `steps[]` array (YAML by
default for readability; pass `--output json` when piping to tooling).
Each entry carries `index` (1-based), `step_run_id`, `flow`, `action`,
`description`, `status` (usually `passed` / `failed` / `skipped`; match
on *not* `passed` and *not* `skipped` rather than on `failed`),
`duration_ms`, `step_number_in_flow`, `step_id_in_test`,
optional `url_before` / `url_after`, an `error` block on
failed entries, and the list of artifact types captured for that
step. The trace also carries `total_steps` (unfiltered count),
`displayed_steps` (when filtering hid entries), and a top-level
`summary` block reflecting `failure_summary` from the API.

---

## debug artifact — envelope and slicing

Default output is a small envelope pointing at the cached file:

```json
{
  "step_run_id": "step-abc-1",
  "type": "network",
  "file": ".mabl/debug/foo-jr/step-run-step-abc-1-network.har",
  "size_bytes": 5242880
}
```

If the artifact does not exist for the step, the envelope contains a
`note` field instead of `file` / `size_bytes`.

`--head` / `--tail` / `--bytes` / `--print` / `--query` / `--text-only`
are mutually exclusive. None of them are valid for `screenshot`
(binary).

### Worked examples

```bash
# Failed and slow HTTP calls
mabl agent debug artifact network foo-jr --step-run-id step-1 \
  --query '.log.entries[]
            | select(.response.status >= 400 or .time >= 2000)
            | {url: .request.url, status: .response.status, ms: .time}'

# JS errors and uncaught exceptions
mabl agent debug artifact console foo-jr --step-run-id step-1 \
  --query '[.console_logs[] | select(.level == "error" or .level == "severe")]
           + (.javascript_exceptions // [])'

# Compact DOM listing — pipe to grep to find the failing element
mabl agent debug artifact dom foo-jr --step-run-id step-1 --text-only | grep -i submit

# Pre-action screenshot
mabl agent debug artifact screenshot foo-jr --step-run-id step-1 --before
```

Artifacts cache to `.mabl/debug/<jr-id>/`. Re-running the same call is
free; you can also bypass the CLI and read the cached file directly
once you know its path.

---

## list-steps entry fields

Each `list-steps` entry carries three positional fields plus `isCursor`,
alongside `id`.
They describe the same step from different angles — pick the one that
matches the input the next command takes:

| Field | Shape | What it is | Use it for |
|---|---|---|---|
| `position` | `"3.2"` | 1-based dot-notation walk through the step tree (flows / step groups descend into the next segment) | `set-current-step` / `run-step` / `run-to-step` all accept it as the step reference. Humans scanning the list match this against what the editor shows. |
| `index` | `0` | 0-based global offset in the flattened runtime list — wrappers and their children share consecutive indices | Stable address for tooling iterating over the YAML output. Do NOT mix with `failure_summary.step_number` (per-flow, 1-based). |
| `path` | `[2, 1]` | The same descent as `position`, but as a structured 0-based array (one less than each `position` segment — so `"3.2"` is `[2, 1]`). Matches `state.nextStepIndex` directly. | Programmatic walks (compare segment-by-segment, slice off the tail). Convert to a `position` string by adding 1 to each segment and joining with `.`. |
| `isCursor` | `true` / `false` | Marks the entry the live cursor currently points at | The step `run-step` will execute when called with no `step_id`. |

`position`, `path`, `isCursor` are always populated, even when
`state.json` hasn't been seeded or its tree drifted from the
snapshot — `list-steps` falls back to a flat 1-based position so the
field is never useful-but-missing, and `isCursor` falls back to
`session.currentStepIndex` so the cursor marker is always visible.

## Error reference

| Error | Meaning |
|-------|---------|
| `Expected a test run ID, e.g. abc123-jr. Got: <x>` | Provided ID is not a test run — must end in `-jr` |
| `Step run not found: <sid>` | The `--step-run-id` does not match any step in this run |
| `<type> not available for step run <sid>` | No artifact of that type was captured (envelope `note`, not a thrown error) |
| `--query only supports JSON artifacts (console, network); got <type>` | Use `--text-only` for DOM, drop `--query` for screenshot |
| `--text-only only supports the dom artifact` | Drop `--text-only` for non-DOM |
| `--head, --tail and --bytes are mutually exclusive` | Pick one window flag |
| `` `jq` not found on PATH `` | Install jq, or read the cached artifact directly |
