#!/usr/bin/env node
// Move every source in skills.json to its latest upstream commit, but only if
// the license is still allowed and every pinned SKILL.md still exists.
// Usage: node scripts/check-updates.mjs [--write] [--report update-report.md]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { MANIFEST_PATH, ROOT, loadManifest, validateManifest } from './lib/manifest.mjs';

const { values: opts } = parseArgs({ options: { write: { type: 'boolean', default: false }, report: { type: 'string' } } });

const headers = { 'User-Agent': 'lean-agent-setup-updater', Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function api(path) {
  const r = await fetch(`https://api.github.com/${path}`, { headers });
  if (!r.ok) throw new Error(`GET ${path}: ${r.status}`);
  return r.json();
}

async function raw(repo, ref, path) {
  const r = await fetch(`https://raw.githubusercontent.com/${repo}/${ref}/${path}`, { headers: { 'User-Agent': headers['User-Agent'] } });
  return r.ok ? r.text() : null;
}

const LICENSE_TEXT = {
  MIT: /\bMIT License\b|Permission is hereby granted, free of charge|^license:\s*MIT\b|##\s*License\s+MIT\b/im,
  'Apache-2.0': /Apache License,?\s+Version 2\.0|^license:\s*Apache-2\.0\b/im,
};

/** True when the repo-level SPDX id matches, or each skill folder / the README states the license. */
async function licenseHolds(src, skills, ref) {
  const repo = await api(`repos/${src.repo}`);
  if (repo.license?.spdx_id === src.license) return { ok: true, how: `repo SPDX ${src.license}` };
  if (repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION') return { ok: false, how: `repo license is now ${repo.license.spdx_id}` };
  const re = LICENSE_TEXT[src.license];
  for (const s of skills) {
    const found = (await raw(src.repo, ref, `${s.path}/LICENSE.txt`)) ?? (await raw(src.repo, ref, `${s.path}/LICENSE`)) ?? (await raw(src.repo, ref, `${s.path}/SKILL.md`));
    if (found && re.test(found)) continue;
    const readme = await raw(src.repo, ref, 'README.md');
    if (readme && re.test(readme)) continue;
    return { ok: false, how: `${s.name}: no ${src.license} statement found` };
  }
  return { ok: true, how: `per-skill/README ${src.license}` };
}

async function main() {
  const m = loadManifest();
  const errs = validateManifest(m);
  if (errs.length) throw new Error(`skills.json invalid:\n${errs.join('\n')}`);
  const lines = [];
  let changed = 0;
  for (const [id, src] of Object.entries(m.sources)) {
    const repoInfo = await api(`repos/${src.repo}`);
    const head = (await api(`repos/${src.repo}/commits/${repoInfo.default_branch}`)).sha;
    const skills = m.skills.filter((s) => s.source === id);
    if (head === src.ref) { lines.push(`- ${src.repo}: up to date (${head.slice(0, 7)})`); continue; }
    const missing = [];
    for (const s of skills) if ((await raw(src.repo, head, `${s.path}/SKILL.md`)) === null) missing.push(s.name);
    const lic = await licenseHolds(src, skills, head);
    if (missing.length || !lic.ok) {
      lines.push(`- ⚠️ ${src.repo}: held at ${src.ref.slice(0, 7)}; ${[missing.length && `missing: ${missing.join(', ')}`, !lic.ok && `license: ${lic.how}`].filter(Boolean).join('; ')}`);
      continue;
    }
    lines.push(`- ${src.repo}: ${src.ref.slice(0, 7)} → ${head.slice(0, 7)} ([diff](https://github.com/${src.repo}/compare/${src.ref}...${head})) · ${lic.how}`);
    src.ref = head;
    changed++;
  }
  const today = new Date().toISOString().slice(0, 10);
  if (changed) m.version = today.replaceAll('-', '.');
  const body = `## Skill update ${today}\n\n${lines.join('\n')}\n`;
  console.log(body);
  if (opts.report) writeFileSync(opts.report, body);
  if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\nversion=${m.version}\n`, { flag: 'a' });
  if (opts.write && changed) {
    writeFileSync(MANIFEST_PATH, JSON.stringify(m, null, 2) + '\n');
    const cl = join(ROOT, 'CHANGELOG.md');
    const prev = existsSync(cl) ? readFileSync(cl, 'utf8').replace(/^# Changelog\s*/, '') : '';
    writeFileSync(cl, `# Changelog\n\n${body}\n${prev}`);
  }
}

main().catch((e) => { console.error(e.message); process.exitCode = 1; });
