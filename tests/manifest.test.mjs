import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadManifest, resolveSkills, validateManifest } from '../scripts/lib/manifest.mjs';

const m = loadManifest();

test('shipped manifest is valid', () => {
  assert.deepEqual(validateManifest(m), []);
});

test('every source and every installable skill is MIT', () => {
  assert.ok(Object.values(m.sources).every((s) => s.license === 'MIT'));
  const { selected, skipped } = resolveSkills(m, { profiles: Object.keys(m.profiles) });
  assert.equal(selected.length, m.skills.length);
  assert.deepEqual(skipped, []);
});

test('non-MIT upstreams are listed for reference only', () => {
  const names = new Set(m.skills.map((s) => s.name));
  for (const o of m.optionalUpstream) {
    assert.notEqual(o.license, 'MIT');
    for (const n of o.skills) assert.ok(!names.has(n), n);
  }
});

test('requires pulls in dependencies', () => {
  const { selected } = resolveSkills(m, { profiles: [], skills: ['tdd'] });
  assert.deepEqual(selected.map((s) => s.name), ['codebase-design', 'tdd']);
});

test('unknown profile or skill throws', () => {
  assert.throws(() => resolveSkills(m, { profiles: ['nope'] }), /Unknown profile/);
  assert.throws(() => resolveSkills(m, { profiles: [], skills: ['nope'] }), /Unknown skill/);
});

test('no AgentKit skill can enter the manifest', () => {
  assert.ok(m.skills.every((s) => !s.name.startsWith('ak-')));
  assert.ok(Object.values(m.sources).every((s) => !/agentkit/i.test(s.repo)));
});

test('validator rejects branch refs and disallowed licenses', () => {
  const bad = structuredClone(m);
  bad.sources.mattpocock.ref = 'main';
  bad.sources.vercel.license = 'Apache-2.0';
  const errs = validateManifest(bad);
  assert.ok(errs.some((e) => /40-char/.test(e)));
  assert.ok(errs.some((e) => /Apache-2.0/.test(e)));
});
