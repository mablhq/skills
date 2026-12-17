# Coverage patterns (the question sets)

Lookup for step 5 of `SKILL.md`'s workflow, **Overlay a coverage pattern**. Read
that first — this is the detail behind it, not a separate workflow.

Match the pages the report saw to a pattern and instantiate every applicable row.
Ignore rows the surface doesn't expose.

**Edit form**
- loads pre-populated with current data
- save persists (reopen → values stuck) ← the central promise
- required-field validation blocks save
- the most app-specific widget works
- cancel/discard discards changes

**Create form**
- required fields gate submission
- happy-path create → the entity appears in the list
- the safe minimal input (avoid side effects)
- cancel abandons without creating

**List / table**
- the expected row is present
- search/filter narrows correctly
- a row action reaches the right place
- empty state when nothing matches

**Detail / read page**
- shows the entity's real data
- each action button routes correctly

**Multi-step / wizard**
- can't advance past an invalid step
- back preserves entered data
- finish persists the whole thing

The domain spark is spotting the one genuinely app-specific control worth its
own test — and the user-visible signal that proves it worked (a value that
sticks on reopen, a control that flips to disabled once configured, a status
badge that changes). Prefer signals a user can see over internal state.

## A quick illustration

Say the request is "add coverage for the profile settings page." You describe
the page in `change.md`, and the exploration report shows a name field
(required), a bio field, an avatar picker, and Save / Cancel. That's an **edit
form**, so you overlay that pattern: loads pre-populated → save persists (reopen,
value stuck) → clearing the required name blocks save → the avatar picker (the
app-specific widget) works → Cancel discards. Five behaviors, each a
self-isolating test that creates its own throwaway profile and deletes it, each
asserting only on what the screen shows. You'd note you deliberately skipped,
say, a theme toggle the report left `not_exercised`, to keep the first cut
focused.
