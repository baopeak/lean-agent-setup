#!/usr/bin/env node
// Validate skills.json. With --remote, also confirm every pinned SKILL.md exists
// upstream and that its frontmatter name matches the folder name we install to
// (the Agent Skills spec requires name == directory name).
import { loadManifest, validateManifest } from './lib/manifest.mjs';

const remote = process.argv.includes('--remote');
const m = loadManifest();
const errors = validateManifest(m);

if (remote) {
  for (const s of m.skills) {
    const src = m.sources[s.source];
    const url = `https://raw.githubusercontent.com/${src.repo}/${src.ref}/${s.path}/SKILL.md`;
    const r = await fetch(url, { headers: { 'User-Agent': 'lean-agent-setup-validate' } });
    if (!r.ok) { errors.push(`${s.name}: ${url} -> ${r.status}`); continue; }
    const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(await r.text());
    const name = fm && /^name:\s*["']?([^"'\r\n]+)/m.exec(fm[1])?.[1].trim();
    if (!fm) errors.push(`${s.name}: SKILL.md has no frontmatter`);
    else if (name !== s.name) errors.push(`${s.name}: frontmatter name is "${name}"; rename the manifest entry to match`);
    if (!/^description:/m.test(fm?.[1] ?? '')) errors.push(`${s.name}: frontmatter has no description`);
  }
}

if (errors.length) {
  console.error(`✗ ${errors.length} problem(s):\n  ${errors.join('\n  ')}`);
  process.exitCode = 1;
} else {
  console.log(`✓ skills.json OK: ${m.skills.length} skills from ${Object.keys(m.sources).length} sources${remote ? ', all present upstream' : ''}`);
}
