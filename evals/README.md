# Eval cases

These test **routing** — whether a skill fires on the phrasing it should, and
stays quiet on phrasing that belongs to a sibling. They do not test whether a
skill completes its job end to end; that needs a real workspace and real
credentials, which an eval run does not have.

Routing is where skills actually fail. A skill's `description` is the only text
the model reads when deciding whether to invoke it, and it competes against
every other skill in the session — including ones we did not write.

## Running them

```bash
claude plugin eval .
```

A two-arm run also scores the same prompts with no plugin loaded and reports the
delta, which is what tells you the skill caused the outcome rather than the
model getting there on its own.

```bash
claude plugin eval . --case 'authoring*'   # one case
claude plugin eval . --json results.json   # machine-readable
```

Results land in `evals/results/` and are gitignored.

## What each skill needs

At minimum, two cases:

1. **One that must fire it** — a request phrased the way a user would type it,
   not naming the skill.
2. **One near-miss that must not** — a request that sounds close but belongs to
   a sibling skill.

The near-miss is the one that catches real problems. A description written to
fire broadly will pass the first case and fail the second.

## Layout

```text
evals/
├── authoring-fires/
│   ├── prompt.md                     # frontmatter: limits; body: the prompt
│   └── graders/
│       ├── authoring-fired.md        # must fire
│       └── not-coverage-design.md    # must not fire the sibling
└── edit-request-does-not-fire-authoring/
    ├── prompt.md
    └── graders/
        ├── authoring-not-fired.md
        └── edit-fired.md
```

## Writing a "must not fire" grader

Set both `min: 0` and `max: 0`, and **set `arm: both`**:

```markdown
---
type: tool_used
tool: Skill
input_match: '"skill"\s*:\s*"(?:[\w-]+:)?mabl-test-authoring"'
min: 0
max: 0
arm: both
---
```

Without `arm: both`, the grader is excluded from scoring in a two-arm run —
every `tool_used` grader targeting `Skill` is treated as a plugin-fired
indicator by default rather than part of the score. A negative check needs to
count in both arms, so it has to say so.

## When a case fails

If the plugin loaded and the delta is near zero with the fired-grader failing,
that is a real finding, not a flaky eval: the description does not trigger on
that phrasing. Fix the description and re-run the same suite.
