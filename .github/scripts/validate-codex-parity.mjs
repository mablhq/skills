#!/usr/bin/env node
// Codex consumes this repo as a plugin rooted at the repo itself, listed by
// .agents/plugins/marketplace.json. It copies the plugin directory into its
// cache on install, which constrains the layout in two ways this script
// enforces:
//   1. Path pointers (skills, mcpServers, interface.logo) must resolve to
//      existing files inside the repo — anything outside is not copied.
//   2. Nothing on those paths may be a symlink. Codex does not follow them: it
//      copies the plugin dir and silently drops symlinked content, so a
//      symlinked skills/ yields a plugin with no skills and a successful-looking
//      `codex plugin add`. Verified against codex-cli 0.149.1.
// Plus manifest parity with the Claude manifest, and that the marketplace points
// at the repo root. Exits non-zero with a clear message on any failure.
import { existsSync, lstatSync, readdirSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createJsonReader, checkManifestParity } from './lib/manifest-parity.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const errors = [];
const readJson = createJsonReader(repoRoot, errors);

// Assert a manifest path pointer resolves to an existing file inside the repo.
// A bare existsSync would pass on an escaping "../foo" that happened to exist.
function checkPluginPath(field, value) {
  if (typeof value !== 'string') return;
  const resolved = resolve(repoRoot, value);
  const relativeToRoot = relative(repoRoot, resolved);
  if (relativeToRoot.startsWith('..') || isAbsolute(relativeToRoot)) {
    errors.push(`.codex-plugin/plugin.json: "${field}" path "${value}" resolves outside the repo — Codex would not copy it`);
  } else if (!existsSync(resolved)) {
    errors.push(`.codex-plugin/plugin.json: "${field}" path "${value}" does not exist`);
  }
}

// Walk a path Codex will copy and reject any symlink along the way.
function checkNoSymlinks(label, absPath) {
  if (!existsSync(absPath)) return;
  if (lstatSync(absPath).isSymbolicLink()) {
    errors.push(`${label} (${relative(repoRoot, absPath) || '.'}) is a symlink — Codex drops symlinked content on install without reporting an error`);
    return;
  }
  if (!lstatSync(absPath).isDirectory()) return;
  for (const entry of readdirSync(absPath)) {
    checkNoSymlinks(label, join(absPath, entry));
  }
}

const codexManifest = readJson('.codex-plugin/plugin.json');
const claudeManifest = readJson('.claude-plugin/plugin.json');
if (codexManifest && claudeManifest) {
  checkManifestParity(codexManifest, claudeManifest, '.codex-plugin/plugin.json', errors);

  for (const field of ['skills', 'mcpServers']) {
    checkPluginPath(field, codexManifest[field]);
  }
  checkPluginPath('interface.logo', codexManifest.interface?.logo);

  for (const [label, value] of [
    ['skills tree', codexManifest.skills],
    ['MCP config', codexManifest.mcpServers],
    ['logo', codexManifest.interface?.logo],
  ]) {
    if (typeof value === 'string') {
      checkNoSymlinks(label, resolve(repoRoot, value));
    }
  }
}

// The Codex marketplace points at this repo as the plugin.
const marketplace = readJson('.agents/plugins/marketplace.json');
if (marketplace) {
  const mablEntry = Array.isArray(marketplace.plugins)
    ? marketplace.plugins.find((p) => p?.name === 'mabl')
    : null;
  if (!mablEntry) {
    errors.push('.agents/plugins/marketplace.json: no plugin entry named "mabl"');
  } else {
    const sourcePath = mablEntry.source?.path;
    const resolvedSource = sourcePath ? resolve(repoRoot, sourcePath) : null;
    if (resolvedSource !== repoRoot) {
      errors.push(`.agents/plugins/marketplace.json: plugin "mabl" source.path must point to ./ (got "${sourcePath}")`);
    }
    if (!existsSync(join(repoRoot, '.codex-plugin', 'plugin.json'))) {
      errors.push('.agents/plugins/marketplace.json: the repo root has no .codex-plugin/plugin.json');
    }
  }
}

if (errors.length) {
  console.error('Codex cross-surface parity validation failed:');
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log('Codex plugin manifest is in parity with the Claude manifest, its paths are real files, and the marketplace points at the repo root.');
