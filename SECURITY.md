# Security policy

## Reporting a vulnerability

If you discover a security vulnerability in the mabl MCP server, in the skills
published here, or in mabl, please report it privately. **Do not** open a public
GitHub issue for security matters.

- Email: <security@mabl.com>
- Or follow the disclosure guidance in the
  [mabl help center](https://help.mabl.com).

Please include enough detail to reproduce the issue (affected endpoint,
request/response, and impact). We will acknowledge your report and keep you
updated as we investigate and remediate.

Note that GitHub issues are disabled on this repository. For non-security bugs
and questions, use the [mabl help center](https://help.mabl.com).

## Scope

This repository contains the public documentation for the hosted mabl MCP server
and the source of the `mabl` plugin — its agent skills and its MCP server
configuration. The MCP server itself is operated by mabl at `mcp.mabl.com` and is
not built from this repository. Reports about the running service,
authentication, or any mabl product should go through the channels above.

## What the plugin runs on your machine

Installing the `mabl` plugin configures three MCP servers. Two of them are
**local** and run on your machine:

- `chrome-for-mabl` and `chrome-devtools` launch
  [`chrome-devtools-mcp`](https://github.com/ChromeDevTools/chrome-devtools-mcp)
  via `npx`, pinned to an exact version in `.mcp.json`. That package is
  maintained by Google's Chrome DevTools team; it is not published by mabl.
- `mabl` is the hosted remote server and runs nothing locally.

In Claude Code only, the plugin also loads `mod/`, a live view of the mabl work
your agent does. It reads your agent's `Bash` and `mabl` MCP calls, checks
running items through the `mabl` server, and runs the mabl CLI and your
system's URL opener for `https://` links on `mabl.com`. The
[README](README.md#live-mabl-view-claude-code) lists exactly what it does.
Disabling the plugin turns it off.

Most agent clients start a plugin's MCP servers as soon as the plugin is
enabled, without a separate per-server prompt — so installing the plugin is
consent to run the two local servers above. Review them before installing if
your environment requires it.

## Handling of credentials

The mabl MCP server authenticates via OAuth against your mabl identity and, on
every surface except Antigravity, never asks you to paste API keys or secrets
into your MCP client configuration. The Antigravity plugin prompts for a
workspace API key when enabled, because Antigravity's browser sign-in does not
complete against the server; Antigravity stores that key outside the repository,
and you can revoke it from the mabl app at any time. Never
share bearer tokens issued to your client. If you believe a token has been
exposed, revoke the client's access from your mabl account settings and
reconnect to obtain a fresh token.
