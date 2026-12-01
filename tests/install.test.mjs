// End-to-end install against GitHub. Runs when NETWORK_TESTS=1 (CI sets it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadManifest, resolveSkills } from '../scripts/lib/manifest.mjs';
import { installSkills, readLock, removeSkills, hashDir } from '../scripts/lib/install.mjs';

const enabled = process.env.NETWORK_TESTS === '1';

test('install core into a fresh project, idempotent, protects foreign folders', { skip: !enabled && 'set NETWORK_TESTS=1' }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'las-'));
  process.env.LEAN_AGENT_CACHE = join(dir, 'cache');
  const root = join(dir, 'proj', '.claude', 'skills');
  mkdirSync(join(root, 'grilling'), { recursive: true });
  writeFileSync(join(root, 'grilling', 'SKILL.md'), 'my own skill');
  const { selected } = resolveSkills(loadManifest(), { profiles: ['core'] });
  const quiet = () => {};

  const first = installSkills(selected, [root], { log: quiet });
  assert.equal(first.skipped.length, 1, 'foreign grilling folder is left alone');
  assert.equal(first.installed.length, selected.length - 1);
  for (const s of selected) assert.ok(existsSync(join(root, s.name, 'SKILL.md')), s.name);

  const second = installSkills(selected, [root], { log: quiet });
  assert.equal(second.installed.length, 0);
  assert.equal(second.unchanged.length, selected.length - 1);

  const forced = installSkills(selected, [root], { force: true, log: quiet });
  assert.equal(forced.installed.length, 1);
  assert.ok(readdirSync(join(dir, 'proj', '.claude', '.skill-backups')).some((n) => n.startsWith('grilling-')));

  const lock = readLock(root);
  assert.equal(hashDir(join(root, 'tdd')), lock.skills.tdd.hash);
  removeSkills(['tdd'], [root], { log: quiet });
  assert.ok(!existsSync(join(root, 'tdd')));
  rmSync(dir, { recursive: true, force: true });
});
