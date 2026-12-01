import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const MANIFEST_PATH = process.env.LEAN_AGENT_MANIFEST || join(ROOT, 'skills.json');

export function loadManifest(path = MANIFEST_PATH) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

/** Validate structure and license policy. Returns a list of error strings. */
export function validateManifest(m) {
  const errors = [];
  const allowed = new Set([...(m.licensePolicy?.default ?? []), ...(m.licensePolicy?.optIn ?? [])]);
  const names = new Set();
  for (const [id, s] of Object.entries(m.sources ?? {})) {
    if (!/^[\w.-]+\/[\w.-]+$/.test(s.repo ?? '')) errors.push(`source ${id}: bad repo "${s.repo}"`);
    if (!/^[0-9a-f]{40}$/.test(s.ref ?? '')) errors.push(`source ${id}: ref must be a full 40-char commit SHA`);
    if (!allowed.has(s.license)) errors.push(`source ${id}: license ${s.license} is not in the license policy`);
  }
  for (const sk of m.skills ?? []) {
    if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(sk.name ?? '')) errors.push(`skill ${sk.name}: invalid name`);
    if (names.has(sk.name)) errors.push(`skill ${sk.name}: duplicate name`);
    names.add(sk.name);
    if (!m.sources?.[sk.source]) errors.push(`skill ${sk.name}: unknown source ${sk.source}`);
    if (!sk.path || sk.path.includes('..')) errors.push(`skill ${sk.name}: invalid path`);
    for (const p of sk.profiles ?? []) if (!m.profiles?.[p]) errors.push(`skill ${sk.name}: unknown profile ${p}`);
    if (!sk.profiles?.length) errors.push(`skill ${sk.name}: needs at least one profile`);
  }
  for (const sk of m.skills ?? []) {
    for (const r of sk.requires ?? []) if (!names.has(r)) errors.push(`skill ${sk.name}: requires unknown skill ${r}`);
  }
  return errors;
}

/**
 * Pick skills by profile and/or explicit name, add their dependencies,
 * then drop anything whose license is not allowed.
 * Returns { selected, skipped } where skipped carries a reason.
 */
export function resolveSkills(m, { profiles = ['core'], skills = [], allowLicenses } = {}) {
  const allow = new Set(allowLicenses ?? m.licensePolicy.default);
  const byName = new Map(m.skills.map((s) => [s.name, s]));
  const wanted = new Set();
  for (const name of skills) {
    if (!byName.has(name)) throw new Error(`Unknown skill: ${name}. Run "list" to see names.`);
    wanted.add(name);
  }
  for (const p of profiles) {
    if (!m.profiles[p]) throw new Error(`Unknown profile: ${p}. Known: ${Object.keys(m.profiles).join(', ')}`);
    for (const s of m.skills) if (s.profiles.includes(p)) wanted.add(s.name);
  }
  const queue = [...wanted];
  while (queue.length) {
    for (const r of byName.get(queue.pop()).requires ?? []) {
      if (!wanted.has(r)) { wanted.add(r); queue.push(r); }
    }
  }
  const selected = [];
  const skipped = [];
  for (const name of wanted) {
    const s = byName.get(name);
    const src = m.sources[s.source];
    if (allow.has(src.license)) selected.push({ ...s, repo: src.repo, ref: src.ref, license: src.license });
    else skipped.push({ name, reason: `${src.license} is not allowed by licensePolicy` });
  }
  selected.sort((a, b) => a.name.localeCompare(b.name));
  return { selected, skipped };
}
