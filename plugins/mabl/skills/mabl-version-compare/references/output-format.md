# Output format

What goes in each section of the written comparison and the reply, for step 6 of `SKILL.md`. That
step owns the rules (omit empty sections, reconcile, no verdict); this is the content of each section.

## The file

Write to `.mabl/compare/<id>-<source>-<target>.md` — the same ignored cache as
the captured diff, so a read-only comparison leaves nothing in `git status`.

- **Compared** — the two versions as integers, which lane, and why those two.
- **Behavioural summary first** — *N functional, M nonfunctional in the test*,
  then *P functional, Q nonfunctional across the R flows it calls*, carrying
  explicit zeros for unclassified and unresolved so a section omitted for being
  empty still reads as looked-at. If nothing survived the gates, say so.
  **Every number counts steps**, and a step belonging to two classes is counted
  once, under the more consequential one. Each must equal the sum of the class
  counts reported below it — a headline that disagrees with its own list is a
  reporting bug, so add it up before printing.
  **Keep the two levels apart.** A step inside a shared flow is not a step in
  this test, and one total covering both would say neither. Give both pairs.
- **Nonfunctional** — one line per class that fired, with counts. Commentary
  rewrites get their step numbers and their before/after text, not just a count.
- **Functional** — structure (added / deleted, naming the evidence each verdict
  rests on), assertions per type source → target with the net, one row per changed
  binding field with its direction, then data bindings, dates, conditionals.
- **Flows** — one subsection per flow enumerated, whether or not it changed, so
  the set the caller can see matches the set that was looked at. Each gives: the
  flow name and invariant id, which side or sides call it and at which steps, the
  two resolved versions with their `created_on_branch` and `created_time`, and
  then either its own functional / nonfunctional breakdown in the same vocabulary,
  or one line saying both sides resolved to the same version and nothing was
  compared, which still leaves whatever its own nested flows produced. Flows on
  one side only are named as called or dropped, with what they hold. Flows left
  unexpanded are listed by id with the reason — depth cap, cycle, or no version
  list on this lane. The verbatim flow-version caveat from step 4
  goes at the head of this section.
- **Unclassified** — every real change that fits no class above, with its field,
  old value and new value.
- **Unresolved** — removals you could not disprove, and what was missing.
- **Not covered** — every applicable item from "What this diff cannot see" in `SKILL.md`.

## The reply

**The reply is terse; the report is complete.** The file carries the evidence;
the reply carries only what the caller acts on: the behavioural headline
(*N functional, M nonfunctional in the test; P functional, Q nonfunctional across
R flows*), one line per functional change — step, class, direction — every
Unresolved and Not-covered caveat verbatim, and the report path. Per-step
evidence chains, added-step inventories, commentary before/after text, and the
class-by-class nonfunctional detail stay in the file; whoever wants them opens
it. Two rules survive the compression: counts come from the
type table, never re-derived in prose, and the loss must not land on the
caveats — an unresolved removal or a not-covered item is never summarized away.

**Flow findings compress the same way, and they do not get demoted.** A
functional change inside a flow earns a line in the reply exactly as a
test-level one does, prefixed with the flow it lives in and the version pair it
came from: *`App - Login` v348 → v349: …*. What stays in the file is the rest of
that flow's diff — its nonfunctional classes, its unchanged inventory, its
per-step evidence. Two things never compress away: the verbatim flow-version
caveat wherever a flow was expanded, and the id of any flow left unexpanded.
When every flow resolved to the same version on both sides, say that in one line
rather than dropping the subject — "expanded 4 flows, none changed between these
versions" is the finding, and silence reads as never having looked.

## Vocabulary

"Step 28's match went from exact to substring" is this skill's answer; "step 28
was weakened" is the caller's, because only they know whether it was asked for.
Same for "seven steps left the test; all seven are in the extracted flow" versus
"this refactor was fine".
