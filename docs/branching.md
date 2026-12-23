# Branching and releases

Installing this plugin without pinning a ref resolves the repository's default
branch, so merging to `main` ships to every unpinned install.

| Branch | What it is | Merge method |
|---|---|---|
| `main` | Production. Every unpinned install resolves here. | Squash |
| `skill/*`, `fix/*`, `docs/*`, `ci/*` | One change. Short-lived, deleted on merge. | — |

## Where the version bump happens

Every merge ships, so a PR that changes what a consumer sees bumps `version` in
all 9 places that carry it (7 plugin manifests + 2 marketplace files) and adds
its own entry to the top of `CHANGELOG.md`. A PR no consumer would notice, such
as a CI change, bumps nothing and adds no entry.

After a PR that bumps `version` merges:

- Run `claude plugin tag --push`, which refuses if the manifests and the
  marketplace entry disagree.
- If the PR changed skills or the Codex manifest, upload a new package to the
  Codex plugin directory. It does not read this repo.

## Trying a change locally

Point a client at your checkout, which involves no marketplace at all:

```bash
claude --plugin-dir <path to your checkout>
```

## Pinning a version

Each release tag is pinnable, so anyone who needs to stay on a known version
can:

```bash
claude plugin marketplace add "mablhq/mabl-for-agents@mabl--v1.9.0"
```
