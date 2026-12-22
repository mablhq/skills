# mabl

This extension connects to the hosted mabl MCP server (`https://mcp.mabl.com/mcp`),
giving you access to the mabl tests, plans, and results for the workspaces your
mabl account can reach. The first connection opens a browser to sign in with your
mabl identity; after that the token is cached.

## Working with mabl tools

- **Most tools need a workspace.** Call `list_mabl_workspaces` first and reuse the
  ID, unless the user names a workspace explicitly.
- **mabl IDs carry a type suffix**, and tools expect the right one: `-j` test,
  `-jr` test run, `-p` plan, `-pr` plan run, `-f` flow, `-a` application,
  `-v` deployment event. When a user pastes an ID, read the suffix before
  choosing a tool — a test ID will not work where a run ID is required.
- **Start from a failure, not a list.** For "why did this fail", go to the AI
  failure analysis for the specific failed run rather than paging through runs.
- **Some tools are AI-powered** (failure analysis, results analysis, cloud test
  generation) and require the corresponding mabl AI entitlements on the
  workspace. They can take 10-30s, and a permission error usually means the
  entitlement is missing rather than the call being wrong.

## Reference

- Tool reference (always current):
  <https://help.mabl.com/hc/en-us/articles/47047431915284>
- Finding mabl resource IDs:
  <https://help.mabl.com/hc/en-us/articles/17782745983636-mabl-resource-IDs>
- Authentication details: [docs/authentication.md](docs/authentication.md)

Calling `tools/list` shows exactly what the server exposes for your account,
which is authoritative over any list written down here.
