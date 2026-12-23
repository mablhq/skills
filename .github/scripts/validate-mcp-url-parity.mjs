#!/usr/bin/env node
// The hosted server's endpoint is written in six places across three different
// schemas: `url` in the plugin MCP configs, `httpUrl` in the Gemini manifest,
// `serverUrl` in the Antigravity config, and prose in the README and docs. A
// find-and-replace that changes the endpoint will miss the Gemini and
// Antigravity entries, because the key it lives under is spelled differently.
// This script asserts every occurrence agrees:
//   1. mcp.json, gemini-extension.json, and mcp_config.json all match the
//      canonical URL in .mcp.json.
//   2. Every mcp.mabl.com URL in the markdown is either that canonical URL or
//      the SSE endpoint documented as the fallback for clients that need it.
// Exits non-zero with a clear message on any failure.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createJsonReader } from './lib/manifest-parity.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const errors = [];
const readJson = createJsonReader(repoRoot, errors);

// Prose files that quote the endpoint. Each must be kept in step with the
// manifests, since a user copy-pastes from here.
const MARKDOWN_SOURCES = ['README.md', 'GEMINI.md', 'docs/TOOLS.md', 'docs/authentication.md', 'SECURITY.md'];

const sharedMcp = readJson('.mcp.json');
const canonicalUrl = sharedMcp?.mcpServers?.mabl?.url;

if (!canonicalUrl) {
  errors.push('.mcp.json has no mcpServers.mabl.url to validate against');
} else {
  const cursorUrl = readJson('mcp.json')?.mcpServers?.mabl?.url;
  if (cursorUrl && cursorUrl !== canonicalUrl) {
    errors.push(`mcp.json points "mabl" at ${cursorUrl}, but .mcp.json says ${canonicalUrl}`);
  }

  // Gemini spells the same field `httpUrl`, which is exactly why it drifts.
  const geminiUrl = readJson('gemini-extension.json')?.mcpServers?.mabl?.httpUrl;
  if (geminiUrl && geminiUrl !== canonicalUrl) {
    errors.push(`gemini-extension.json points "mabl" at httpUrl ${geminiUrl}, but .mcp.json says ${canonicalUrl}`);
  }

  // Antigravity spells it `serverUrl` (and accepts `url`) — a third spelling to drift.
  const antigravityServer = readJson('mcp_config.json')?.mcpServers?.mabl;
  const antigravityUrl = antigravityServer?.serverUrl ?? antigravityServer?.url;
  if (antigravityUrl && antigravityUrl !== canonicalUrl) {
    errors.push(`mcp_config.json points "mabl" at ${antigravityUrl}, but .mcp.json says ${canonicalUrl}`);
  }

  const sseUrl = new URL(canonicalUrl);
  sseUrl.pathname = '/sse';
  const allowed = new Set([canonicalUrl, sseUrl.toString()]);
  // OAuth discovery lives under /.well-known/ and is addressed by the spec, not
  // by our config — it moves independently of the transport endpoint.
  const discoveryPrefix = new URL('/.well-known/', canonicalUrl).toString();

  for (const source of MARKDOWN_SOURCES) {
    const path = resolve(repoRoot, source);
    if (!existsSync(path)) continue;
    const found = readFileSync(path, 'utf8').match(/https:\/\/mcp\.mabl\.com[^\s"'`)\]]*/g) ?? [];
    for (const url of new Set(found)) {
      if (allowed.has(url) || url.startsWith(discoveryPrefix)) continue;
      errors.push(`${source} references ${url}, which is neither the canonical ${canonicalUrl} nor the documented SSE endpoint ${sseUrl}`);
    }
  }
}

if (errors.length) {
  console.error('MCP endpoint parity validation failed:');
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log('The mabl MCP endpoint is consistent across every manifest and doc.');
