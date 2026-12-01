import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { lintInstructionText, lintInstructionFile } from '../scripts/lib/lint.mjs';
import { ROOT } from '../scripts/lib/manifest.mjs';

const none = () => false;

test('clean file has no issues', () => {
  assert.deepEqual(lintInstructionText('# Project\n\n- Run `npm test` before you finish.\n', { exists: none }), []);
});

test('flags secrets', () => {
  const r = lintInstructionText('token: ghp_abcdefghijklmnopqrstuvwxyz0123456789AB\n', { exists: none });
  assert.ok(r.some((i) => i.level === 'error' && /secret/.test(i.message)));
});

test('flags shouting and filler, ignores code', () => {
  const text = 'You are an expert engineer.\nYou MUST do it. NEVER skip. ALWAYS check. IMPORTANT: yes.\n```\nMUST MUST MUST\n```\n';
  const r = lintInstructionText(text, { exists: none });
  assert.ok(r.some((i) => /ALL-CAPS/.test(i.message) && /4 ALL-CAPS/.test(i.message)));
  assert.ok(r.some((i) => /Persona/.test(i.message)));
});

test('flags missing @import and CLAUDE.md that does not import AGENTS.md', () => {
  const r = lintInstructionText('@docs/missing.md\n', { file: '/x/CLAUDE.md', exists: (p) => p.endsWith('AGENTS.md') });
  assert.ok(r.some((i) => /Import target not found/.test(i.message)));
  assert.ok(r.some((i) => /not imported/.test(i.message)));
});

test('flags unfilled TODO lines outside comments', () => {
  const r = lintInstructionText('<!-- TODO in a comment -->\n- Install: TODO\n', { exists: none });
  assert.equal(r.filter((i) => /TODO/.test(i.message)).length, 1);
});

test('flags oversized files', () => {
  const r = lintInstructionText('x\n'.repeat(250), { exists: none });
  assert.ok(r.some((i) => /250 lines|251 lines/.test(i.message)));
});

test('shipped templates and repo instructions lint clean', () => {
  const files = [
    join(ROOT, 'AGENTS.md'),
    join(ROOT, 'CLAUDE.md'),
    ...['global', 'project'].flatMap((d) => readdirSync(join(ROOT, 'templates', d)).filter((f) => f.endsWith('.md')).map((f) => join(ROOT, 'templates', d, f))),
  ];
  for (const f of files) {
    const errs = lintInstructionFile(f).filter((i) => !(f.includes('templates') && /not found|TODO/.test(i.message)));
    assert.deepEqual(errs, [], f);
  }
});
