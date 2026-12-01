#!/usr/bin/env node
// Generate docs/skills.md from skills.json. `--check` fails if the file is stale (used in CI).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadManifest } from './lib/manifest.mjs';

const m = loadManifest();
const out = [];
out.push('# Skill catalog', '');
out.push(`Generated from \`skills.json\` (version ${m.version}) by \`node scripts/gen-catalog.mjs\`. Do not edit by hand.`, '');
out.push('Every skill this tool installs is **MIT**-licensed.', '');
out.push('## Sources', '', '| Source | License | Pinned commit |', '|---|---|---|');
for (const s of Object.values(m.sources)) {
  out.push(`| [${s.repo}](https://github.com/${s.repo}) | ${s.license} | [\`${s.ref.slice(0, 7)}\`](https://github.com/${s.repo}/tree/${s.ref}) |`);
}
for (const [p, desc] of Object.entries(m.profiles)) {
  const list = m.skills.filter((s) => s.profiles.includes(p));
  out.push('', `## \`${p}\``, '', desc, '', '| Skill | Where it comes from | License | Replaces | Why it is here |', '|---|---|---|---|---|');
  for (const s of list) {
    const src = m.sources[s.source];
    const link = `[${src.repo}/${s.path}](https://github.com/${src.repo}/tree/${src.ref}/${s.path})`;
    out.push(`| \`${s.name}\` | ${link} | ${src.license} | ${(s.replaces ?? []).join(', ') || '–'} | ${s.why}${s.requires ? ` Requires ${s.requires.map((r) => `\`${r}\``).join(', ')}.` : ''} |`);
  }
}
out.push('', '## Not installed: non-MIT upstreams', '', 'Good skills that are not MIT. Install them from the vendor if you accept their license.', '', '| Repo | License | Skills |', '|---|---|---|');
for (const o of m.optionalUpstream ?? []) {
  out.push(`| [${o.repo}](https://github.com/${o.repo}) | ${o.license} | ${o.skills.map((x) => `\`${x}\``).join(', ')} |`);
}
out.push('', '## Left out on purpose', '', '| Source | Reason |', '|---|---|');
for (const [k, v] of Object.entries(m.licensePolicy.excluded)) out.push(`| ${k} | ${v} |`);
const text = out.join('\n') + '\n';

const file = join(ROOT, 'docs', 'skills.md');
if (process.argv.includes('--check')) {
  if (!existsSync(file) || readFileSync(file, 'utf8').replace(/\r\n/g, '\n') !== text) {
    console.error('docs/skills.md is out of date. Run: node scripts/gen-catalog.mjs');
    process.exitCode = 1;
  } else console.log('✓ docs/skills.md is current');
} else {
  writeFileSync(file, text);
  console.log(`wrote ${file}`);
}
