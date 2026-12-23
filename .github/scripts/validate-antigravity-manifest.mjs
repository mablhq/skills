#!/usr/bin/env node
// Antigravity reads .antigravity-plugin/plugin.json — which takes precedence
// over the root plugin.json in a multi-provider repo — and mcp_config.json at
// the plugin root. Its manifest schema rejects unknown fields, so the Copilot
// manifest cannot stand in for it, and its MCP config is the one place the
// hosted server is configured with an API-key header instead of OAuth. This
// script asserts:
//   1. .antigravity-plugin/plugin.json exists, has a kebab-case name, and agrees
//      with the Claude manifest on name/version/description/author.
//   2. Its logo and skills paths resolve to real files in the repo, it lists 1
//      to 3 suggested prompts, and it has no "mcpServers" field.
//   3. mcp_config.json exists, every server has a transport, the local servers
//      match the ones in .mcp.json, and every ${VAR} a server interpolates is
//      declared in that server's `variables` — otherwise Antigravity sends the
//      literal placeholder as the header value.
//   4. skills/ sits at the repo root, where Antigravity discovers skills.
// Exits non-zero with a clear message on any failure.
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createJsonReader, checkManifestParity } from './lib/manifest-parity.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const errors = [];
const readJson = createJsonReader(repoRoot, errors);

const MANIFEST = '.antigravity-plugin/plugin.json';
const MCP_CONFIG = 'mcp_config.json';
// Expanded by Antigravity itself, so no server has to declare them.
const BUILT_IN_VARIABLES = new Set(['PLUGIN_ROOT', 'PLUGIN_DATA']);

const manifest = readJson(MANIFEST);
const claudeManifest = readJson('.claude-plugin/plugin.json');

if (manifest) {
  if (!manifest.name) {
    errors.push(`${MANIFEST}: "name" is required`);
  } else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(manifest.name)) {
    // `agy plugin install` and the Marketplace require kebab-case.
    errors.push(`${MANIFEST}: "name" must be kebab-case, got "${manifest.name}"`);
  }

  if (typeof manifest.logo === 'string' && !/^https:\/\//.test(manifest.logo)) {
    if (!existsSync(resolve(repoRoot, manifest.logo))) {
      errors.push(`${MANIFEST}: "logo" path "${manifest.logo}" does not exist`);
    }
  }

  if (!Array.isArray(manifest.skills) || manifest.skills.length === 0) {
    errors.push(`${MANIFEST}: "skills" must be a non-empty array of paths`);
  } else {
    for (const path of manifest.skills) {
      if (typeof path !== 'string' || !existsSync(resolve(repoRoot, path))) {
        errors.push(`${MANIFEST}: "skills" path "${path}" does not exist`);
      }
    }
  }

  const prompts = manifest.suggestedPrompts;
  if (!Array.isArray(prompts) || prompts.length === 0 || prompts.length > 3) {
    errors.push(`${MANIFEST}: "suggestedPrompts" must list 1 to 3 prompts — Antigravity truncates past 3`);
  }

  if ('mcpServers' in manifest) {
    errors.push(`${MANIFEST}: Antigravity ignores "mcpServers" and always loads ${MCP_CONFIG} — remove the field`);
  }

  if (claudeManifest) {
    checkManifestParity(manifest, claudeManifest, MANIFEST, errors);
  }
}

const sharedMcp = readJson('.mcp.json');
const mcpConfig = readJson(MCP_CONFIG);

if (mcpConfig) {
  const servers = mcpConfig.mcpServers;
  if (!servers || typeof servers !== 'object') {
    errors.push(`${MCP_CONFIG}: "mcpServers" is missing`);
  } else {
    if (!servers.mabl) {
      errors.push(`${MCP_CONFIG}: no "mabl" server — the plugin would install without the hosted tools`);
    }

    for (const [name, server] of Object.entries(servers)) {
      if (!server.command && !(server.serverUrl ?? server.url)) {
        errors.push(`${MCP_CONFIG}: server "${name}" has neither "command" nor "serverUrl"`);
      }

      const variables = Array.isArray(server.variables) ? server.variables : [];
      const declared = new Set();
      for (const variable of variables) {
        if (!variable?.name) {
          errors.push(`${MCP_CONFIG}: server "${name}" declares a variable with no "name"`);
        } else {
          declared.add(variable.name);
        }
      }

      const referenced = JSON.stringify(server).match(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g) ?? [];
      for (const placeholder of new Set(referenced)) {
        const variableName = placeholder.slice(2, -1);
        if (BUILT_IN_VARIABLES.has(variableName) || declared.has(variableName)) continue;
        errors.push(
          `${MCP_CONFIG}: server "${name}" interpolates ${placeholder} but declares no variable "${variableName}" — Antigravity would send the placeholder text verbatim`,
        );
      }
    }

    // The local servers are the same ones every other surface runs; only the
    // hosted server is configured differently here, on purpose.
    if (sharedMcp?.mcpServers) {
      for (const [name, shared] of Object.entries(sharedMcp.mcpServers)) {
        if (!shared.command) continue;
        const ours = servers[name];
        if (!ours) {
          errors.push(`${MCP_CONFIG}: local server "${name}" from .mcp.json is missing`);
          continue;
        }
        if (ours.command !== shared.command || JSON.stringify(ours.args ?? []) !== JSON.stringify(shared.args ?? [])) {
          errors.push(`${MCP_CONFIG}: local server "${name}" differs from .mcp.json — keep the two in step`);
        }
      }
    }
  }
}

if (!existsSync(resolve(repoRoot, 'skills'))) {
  errors.push('skills/ is missing from the repo root — Antigravity discovers skills only there');
}

if (errors.length) {
  console.error('Antigravity plugin validation failed:');
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log('Antigravity plugin manifest is in parity with the Claude manifest and mcp_config.json is consistent with .mcp.json.');
