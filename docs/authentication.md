# Authentication

The mabl MCP server uses the standard MCP OAuth 2.1 authorization-code flow with
PKCE. You sign in with your existing mabl identity, so on most clients there are
no API keys to create, copy, or rotate. The one exception is Antigravity — see
[API key alternative](#api-key-alternative).

## What happens on first connect

1. Your MCP client discovers the server's OAuth metadata from
   `https://mcp.mabl.com/.well-known/oauth-protected-resource`.
2. The client registers itself dynamically and starts the authorization flow.
3. Your browser opens to sign in to mabl and approve access for the client.
4. The client receives a bearer token and stores it. Subsequent requests reuse
   the token automatically; you only re-authorize when the token expires or you
   revoke access.

You authorize access for the mabl account you sign in with — the server only
exposes the workspaces, tests, and results that account can already see in
mabl.

## API key alternative

The server also accepts a mabl workspace API key in an `x-api-key` header, for
clients that cannot complete the browser flow. An "Editor" key lets every tool
work; a "Viewer" key limits you to read-only tools. Access is scoped to the
workspace the key was created in, and lasts until the key is deleted or expires.
See [API key authentication for the mabl MCP](https://help.mabl.com/hc/en-us/articles/48563261741204)
in the help center.

The Antigravity plugin uses this method: Antigravity's browser sign-in for remote
MCP servers does not currently complete against this server, so the plugin
prompts for the key when you enable it and stores it in Antigravity's own
configuration, outside your repository.

## Permissions and entitlements

- The server acts as **you**: it can read and act on exactly the workspaces and
  resources your mabl account has access to, and nothing more.
- The AI-powered tools (failure analysis, results-analysis chat, cloud test
  generation) additionally require the relevant mabl AI entitlements on the
  workspace. If your workspace lacks them, those specific tools return an
  entitlement error while the rest continue to work.

## Revoking access

Revoke a client's access from your mabl account settings, or simply remove the
mabl server from your MCP client. The next connection will require a fresh
sign-in.

## Troubleshooting

- **Browser didn't open / sign-in loops:** remove and re-add the server in your
  client to restart the flow.
- **"Unauthorized" after working previously:** your token expired — reconnect to
  re-authorize.
- **AI tools return an entitlement error:** confirm your workspace has the
  relevant mabl AI features enabled.

For anything else, see the [mabl help center](https://help.mabl.com).
