# What a skill is

> A skill is a procedure that teaches someone else's coding agent how to do one
> job with mabl, packaged so it works unchanged across every client we install
> into.

Each clause carries weight. *Procedure* rules out reference material. *One job*
rules out the catch-all. *Someone else's agent* is what makes this different
from an internal helper: it runs in a stranger's repo, against their workspace,
alongside skills we did not write and cannot see.

## Anatomy

```text
skills/mabl-debug/
├── SKILL.md            ← the only required file: frontmatter + procedure
└── references/         ← optional; must live INSIDE this folder
    └── command-reference.md
```

Three rules hold for every skill:

- **Folder name equals frontmatter `name`**, kebab-case and unprefixed. A
  mismatch fails silently in some clients rather than erroring.
- **The folder is self-contained.** `gh skill install` copies exactly one
  folder, so a path that escapes it ships broken.
- **It opens with the mabl CLI prerequisite block**, which installs or upgrades
  the CLI if the version the skill needs is missing.

## The frontmatter contract

| Field | Required | What it is for |
|---|---|---|
| `name` | Yes | Identity. Must equal the folder name. |
| `description` | Yes | The routing interface — see below. The highest-leverage field in the file. |
| `allowed-tools` | No | Narrows what the skill may reach for. Absent means no restriction, which is rarely what you want. |

## The description is an interface, not documentation

The `description` is the only text a model sees when deciding whether to fire.
It is read at routing time, against a session that may have dozens of other
skills loaded, most written by people who never saw ours. It is closer to a
function signature than to a README.

So a description that reads well to a human can still be a bad description:

```yaml
# Weak — accurate, and useless for routing
description: Helps you debug mabl tests.
```

```yaml
# Strong — says when to fire, and when not to
description: |
  Diagnose and fix failures detected by mabl end-to-end tests. Forensic
  inspection of an already-failed run plus a live session that re-runs the
  test step-by-step in a real Chrome.
  Fire when the user mentions a mabl test failure, gives a test run ID
  (`*-jr`) or plan run ID (`*-pr`), asks to investigate / debug / fix /
  reproduce a failing test, or pairs "mabl" with words like "failing",
  "broken", "regression", "step through".
  For CREATING a test use mabl-test-authoring.
```

The difference is that the second says *when to fire* and *when not to*. The
first says only what the skill is about, which every sibling skill also says.

## Admissibility

A skill is admissible when all five hold:

1. **It has a trigger.** The description names concrete phrases and IDs that
   should fire it.
2. **It has a boundary.** It says which sibling skill to use instead, in both
   directions.
3. **It is self-contained.** No path escapes the skill folder.
4. **It is procedural.** It encodes how to do a task. Reference material with no
   procedure belongs in `docs/`, or in a `references/` file inside the skill
   that needs it.
5. **It ships eval cases.** At minimum one case that must fire it and one
   near-miss that must not. See [`evals/README.md`](../evals/README.md).

The fifth is the real quality gate. Everything else a linter can check; whether
a skill fires when it should is only checkable by running it.

## What is not a skill

- **Reference material.** A document with no procedure is `docs/`, or a
  `references/` file inside the skill that needs it.
- **A near-duplicate.** A variant differing only in tone or scope belongs as a
  branch inside the existing skill. A near-identical description makes routing
  worse for its siblings — adding one is a change to all of them.
- **Anything internal-only.** If the trigger cannot be stated without naming a
  system a public consumer has no access to, it does not belong here.
- **A skill that only works in one client.** Every surface installs from here.
  Something depending on one client's behavior ships broken to the rest.
- **An untriggerable skill.** If nobody can say what phrasing should fire it,
  the model cannot either.

That last one is not free. A skill nobody fires still loads its description into
every session that installs the plugin. Dead skills are a tax on the live ones,
which is why removing one is a normal, expected kind of PR.
