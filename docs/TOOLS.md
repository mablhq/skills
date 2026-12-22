# mabl MCP tools

> **The canonical, always-current tool reference lives here:**
> <https://help.mabl.com/hc/en-us/articles/47047431915284>
>
> That page is regenerated from the live mabl MCP server on every release, so it
> always matches exactly what the server exposes. To avoid drift, this
> repository intentionally does **not** maintain its own per-tool list — connect
> a client (see the [README](../README.md)) and call `tools/list`, or read the
> help center article above.

At a high level, the server groups its tools into these areas (the specific
tools within each area evolve over time — see the reference above for the
current set):

- **User** — info about the authenticated mabl user.
- **Tests** — search, inspect, run, and create mabl tests (including cloud test
  generation).
- **Plans** — list plans and retrieve plan run results.
- **Workspace & environment** — workspaces, applications, environments, and
  credentials.
- **Analysis & deployment** — AI failure analysis, conversational results
  analysis, and deployment results.
- **Integrations** — e.g. Xray test-case linking.

Many tools take mabl resource IDs as input. See
[obtaining mabl resource IDs](https://help.mabl.com/hc/en-us/articles/17782745983636-mabl-resource-IDs)
for how to find them.
