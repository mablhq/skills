#!/usr/bin/env node
// `gemini extensions install <github url>` reads gemini-extension.json from the
// root of the cloned repo, and discovers skills only at <extension root>/skills/
// — neither path is configurable in its schema. This script asserts what Gemini
// needs is actually there:
//   1. gemini-extension.json exists at the root and is valid JSON.
//   2. It agrees with the Claude plugin manifest on name/version/description
//      (not author — the Gemini schema has no author field).
//   3. Its contextFileName resolves to a file that actually exists.
//   4. skills/ sits at the repo root, so Gemini users get the skills and not
//      just the MCP server.
// Exits non-zero with a clear message on any failure.
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createJsonReader, checkFieldParity } from './lib/manifest-parity.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const errors = [];
const readJson = createJsonReader(repoRoot, errors);

const geminiManifest = readJson('gemini-extension.json');
const claudeManifest = readJson('.claude-plugin/plugin.json');

if (geminiManifest && claudeManifest) {
  checkFieldParity(geminiManifest, claudeManifest, 'gemini-extension.json', errors);
}

if (geminiManifest) {
  // Gemini falls back to GEMINI.md when contextFileName is absent, but we set it
  // explicitly — so a typo would silently ship an extension with no guidance.
  const contextFileName = geminiManifest.contextFileName;
  if (!contextFileName) {
    errors.push('gemini-extension.json is missing "contextFileName" — Gemini users get no tool-usage guidance without it');
  } else if (!existsSync(resolve(repoRoot, contextFileName))) {
    errors.push(`gemini-extension.json points contextFileName at "${contextFileName}", which does not exist`);
  }

  if (!geminiManifest.mcpServers?.mabl) {
    errors.push('gemini-extension.json declares no "mabl" MCP server — the extension would install nothing useful');
  }
}

// Gemini reads skills only from <extension root>/skills/. If the tree ever moves
// back under a subdirectory, Gemini silently ships the MCP server with no skills.
if (!existsSync(resolve(repoRoot, 'skills'))) {
  errors.push('skills/ is missing from the repo root — Gemini discovers skills only there, so its users would get the MCP server and nothing else');
}

if (errors.length) {
  console.error('Gemini extension manifest validation failed:');
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log('Gemini extension manifest is in sync with the Claude manifest.');
