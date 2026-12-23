# The two lanes in detail

What each lane can and cannot ask, and the output-file mechanics. `SKILL.md` owns which lane to
use and what to report; this is the detail behind it.

## What each lane can ask

- **MCP alone is enough for everything here**, including the flow reads that the
  relocation gate depends on and the flow expansion in step 4.
- **The CLI alone diffs tests and flows** but cannot date a version or list a
  flow's versions. It *can* read a flow on a branch
  (`mabl flows export --mabl-branch`), but **the export carries no step ids**: it
  shows the flow is non-empty and which types are in it, and cannot prove *these*
  removed steps are the ones inside. On that lane extraction is corroborated, not
  confirmed — and an unproven removal is never a deletion.
- **Flow expansion degrades on the CLI lane.** `mabl flows compare` takes
  `<*-f>:<N>` happily, so the CLI can diff two flow versions you already know the
  numbers of. What it cannot do is *discover* them: with no flow version list and
  no `created_time` on the test list, there is nothing to resolve a version from.
  Without those numbers, enumerate the flows each side calls, name them, and
  report them as **not expanded** with the reason. Never substitute a diff of the
  flows' latest versions and present it as the diff between these two test
  versions.
- **`mabl tests export <id>:<N>` is not the shortcut it looks like.** It does take
  a version, and it does inline each nested flow's steps, which reads like flow
  expansion for free. The inlined bodies are the flows' **current latest**, not
  the versions contemporaneous with test version `N`: checked here, a v72 export
  carried flow text authored well after v72. The export also drops step ids and
  every field but the descriptions, and `--mabl-branch` was ignored on every
  branch name tried, including a bogus one that raised no error. Use it to see
  the shape of a test at a version; do not build a flow comparison on it.
- **`mabl tests export --format json` drops step ids entirely**, so an export can
  count assertions but never resolve a removal. Wrong surface for this work.
- **There is no `mabl flows versions`**, and `mabl flows list` has no `--output`
  at all. Flow version numbers are discoverable only on the MCP lane; without it,
  compare two flow ids and say the versions weren't available.

## Version lists

`list_mabl_test_versions` returns, newest first: `version`, `is_latest`, `created_on_branch`,
`created_time` (**Unix epoch milliseconds**), `change_description`.

```
list_mabl_test_versions({ testId: "<*-j>" })                    // full history
list_mabl_test_versions({ testId: "<*-j>", branch: "<name>" })  // one branch
```

**`change_description` is almost always absent**; where populated it is
system-generated ("Merged master into …", "Restored version 8") and never names a
person. `created_time` answers dated questions; treat the description as a bonus.

The CLI's list gives `v<N>`, a `(latest)` marker, and the branch — no timestamps,
so date a version from other dated evidence and say you did it indirectly.
`mabl tests versions` **rejects `--output json`** (prints help, exits non-zero).
Text is the only form.

## Capturing the diff

```bash
mkdir -p .mabl/compare
printf '*\n' > .mabl/.gitignore   # idempotent; see below
mabl tests compare <source> <target> --output json > .mabl/compare/<id>-<a>-<b>.json
```

**Guarantee the ignore; don't assume it.** `.mabl/` is the CLI's own cache
directory, but the root `.gitignore` entry for it is written by `mabl agent
debug`. In a repo where only `compare` has run, `.mabl/` shows up as untracked.
A `.gitignore` of `*` inside `.mabl/` covers the whole tree including itself,
needs no edit to a tracked file, and coexists with the root entry if a debug
command adds it later.

`--output json` is the only structured form; `-a` affects the human view, not the
JSON. Diffs are large — every `unchanged` step carries its full descriptor — so
on the MCP lane the response often overflows and is written to a file. That is
convenient: **the `jq` recipes in `reading-the-diff.md` work on either
lane**, since both end as a file.
