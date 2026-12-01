// lean-agent-setup CLI. Zero dependencies, Node 20+, needs git on PATH.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { parseArgs } from 'node:util';
import { loadManifest, resolveSkills, validateManifest, ROOT } from './manifest.mjs';
import { TARGETS, installSkills, removeSkills, readLock, hashDir } from './install.mjs';
import { lintInstructionFile } from './lint.mjs';

const HELP = `lean-agent-setup: lean agent instructions and MIT-licensed skills for Claude Code, Codex, Gemini CLI and Antigravity

Usage: node scripts/setup.mjs <command> [options]

Commands
  quick                 init + install core skills for this project (the 30-second path)
  init                  project: write AGENTS.md, CLAUDE.md, .gemini/settings.json into --dir
                        user (--scope user): write ~/.codex/AGENTS.md, ~/.claude/CLAUDE.md, ~/.gemini/AGENTS.md
                        Existing files are never overwritten (except the Gemini copy with --force)
  install               install skills from skills.json
  update                same as install; run after "git pull" to move to the newly pinned versions
  remove <names...>     remove skills this tool installed
  list                  show profiles and skills with source and license
  doctor                compare installed skills with the manifest and lint instruction files
  lint [files...]       lint AGENTS.md / CLAUDE.md / GEMINI.md (default: the ones in --dir)

Options
  --scope user|project  user = home folders, project = --dir (default: project)
  --dir <path>          project root (default: current folder)
  --agents <list>       claude,codex,gemini,antigravity (default: all)
  --profiles <list>     core,frontend,backend (default: core)
  --skills <list>       extra skills by name
  --force               replace folders this tool did not create (old copy goes to .skill-backups)
  --dry-run             print what would change
`;

const csv = (v) => (v ? String(v).split(',').map((x) => x.trim()).filter(Boolean) : []);

function parse(argv) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      scope: { type: 'string', default: 'project' },
      dir: { type: 'string', default: process.cwd() },
      agents: { type: 'string', default: 'claude,codex,gemini,antigravity' },
      profiles: { type: 'string' },
      skills: { type: 'string' },
      force: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  return { cmd: positionals[0], rest: positionals.slice(1), o: values };
}

function roots(o) {
  const dir = resolve(o.dir);
  if (o.scope !== 'user' && o.scope !== 'project') throw new Error('--scope must be user or project');
  const list = csv(o.agents).map((a) => {
    const t = TARGETS[a];
    if (!t) throw new Error(`Unknown agent "${a}". Use ${Object.keys(TARGETS).join(', ')}.`);
    return o.scope === 'user' ? t.user() : t.project(dir);
  });
  return [...new Set(list)];
}

function cmdList(m) {
  for (const [p, desc] of Object.entries(m.profiles)) {
    console.log(`\n[${p}] ${desc}`);
    for (const s of m.skills.filter((x) => x.profiles.includes(p))) {
      const src = m.sources[s.source];
      console.log(`  ${s.name.padEnd(34)} ${src.license.padEnd(10)} ${src.repo}/${s.path}`);
    }
  }
}

function cmdInstall(m, o) {
  const profiles = o.profiles ? csv(o.profiles) : (o.skills ? [] : ['core']);
  const { selected, skipped } = resolveSkills(m, { profiles, skills: csv(o.skills) });
  const targets = roots(o);
  console.log(`Installing ${selected.length} skill(s) into:\n${targets.map((t) => `  ${t}`).join('\n')}`);
  for (const s of skipped) console.log(`  skipped ${s.name}: ${s.reason}`);
  const r = installSkills(selected, targets, { dryRun: o['dry-run'], force: o.force });
  if (!o['dry-run']) {
    console.log(`Done: ${r.installed.length} installed/updated, ${r.unchanged.length} unchanged, ${r.skipped.length} left alone.`);
    for (const s of r.skipped) console.log(`  left alone: ${s}`);
  }
  return r.skipped.length ? 2 : 0;
}

const PROJECT_FILES = [
  ['templates/project/AGENTS.md', 'AGENTS.md'],
  ['templates/project/CLAUDE.md', 'CLAUDE.md'],
  ['templates/project/gemini-settings.json', '.gemini/settings.json'],
];

function writeIfMissing(dest, content, label, o) {
  if (existsSync(dest)) { console.log(`  kept existing ${label}`); return false; }
  if (o['dry-run']) { console.log(`  would write ${label}`); return false; }
  mkdirSync(join(dest, '..'), { recursive: true });
  writeFileSync(dest, content);
  console.log(`  wrote ${label}`);
  return true;
}

/**
 * User scope: one canonical ~/.codex/AGENTS.md (Codex reads only this path),
 * ~/.claude/CLAUDE.md imports it, and ~/.gemini/AGENTS.md is a copy for
 * Antigravity and Gemini CLI, which cannot import from another folder.
 */
function initUser(o) {
  const home = homedir();
  const canonical = join(home, '.codex', 'AGENTS.md');
  writeIfMissing(canonical, readFileSync(join(ROOT, 'templates/global/AGENTS.md'), 'utf8'), canonical, o);
  writeIfMissing(join(home, '.claude', 'CLAUDE.md'), readFileSync(join(ROOT, 'templates/global/CLAUDE.md'), 'utf8'), join(home, '.claude', 'CLAUDE.md'), o);
  const copy = join(home, '.gemini', 'AGENTS.md');
  if (existsSync(canonical)) {
    const want = readFileSync(canonical, 'utf8');
    if (existsSync(copy) && readFileSync(copy, 'utf8') !== want) {
      if (!o.force) console.log(`  ${copy} differs from ${canonical}; rerun with --force to back it up and copy again`);
      else if (!o['dry-run']) {
        writeFileSync(`${copy}.bak-${Date.now()}`, readFileSync(copy));
        writeFileSync(copy, want);
        console.log(`  synced ${copy} (old copy kept as .bak)`);
      }
    } else writeIfMissing(copy, want, copy, o);
  }
  const gs = join(home, '.gemini', 'settings.json');
  if (existsSync(gs)) {
    const cfg = JSON.parse(readFileSync(gs, 'utf8'));
    if (!cfg.context?.fileName) {
      cfg.context = { ...(cfg.context ?? {}), fileName: ['AGENTS.md', 'GEMINI.md'] };
      if (!o['dry-run']) writeFileSync(gs, JSON.stringify(cfg, null, 2) + '\n');
      console.log(`  ${o['dry-run'] ? 'would add' : 'added'} context.fileName to ${gs}`);
    }
  } else {
    // No Gemini CLI settings yet: Antigravity reads ~/.gemini/AGENTS.md without them, so only hint.
    console.log(`  Gemini CLI users: add {"context":{"fileName":["AGENTS.md","GEMINI.md"]}} to ${gs}`);
  }
  console.log(`Edit ${canonical} first: language, OS and the rules you keep repeating. Then rerun with --force to refresh the Gemini copy.`);
}

function cmdInit(o) {
  if (o.scope === 'user') return initUser(o);
  const dir = resolve(o.dir);
  for (const [from, to] of PROJECT_FILES) writeIfMissing(join(dir, to), readFileSync(join(ROOT, from), 'utf8'), to, o);
  console.log('Next: fill in the TODO lines in AGENTS.md (commands, gotchas, rules only this repo has), then delete the TODO comments.');
}

function printLint(files) {
  let errors = 0;
  for (const f of files) {
    const issues = lintInstructionFile(f);
    console.log(`${issues.length ? '✗' : '✓'} ${f}`);
    for (const i of issues) {
      if (i.level === 'error') errors++;
      console.log(`    ${i.level}${i.line ? ` L${i.line}` : ''}: ${i.message}`);
    }
  }
  return errors;
}

function instructionFiles(dir) {
  return ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', '.claude/CLAUDE.md'].map((f) => join(dir, f)).filter(existsSync);
}

function cmdDoctor(m, o) {
  let problems = 0;
  for (const root of roots(o)) {
    const lock = readLock(root);
    const names = Object.keys(lock.skills);
    console.log(`\n${root}: ${names.length} managed skill(s)`);
    for (const name of names) {
      const e = lock.skills[name];
      const want = m.skills.find((s) => s.name === name);
      const src = want && m.sources[want.source];
      const dest = join(root, name);
      if (!existsSync(dest)) { problems++; console.log(`  ✗ ${name}: missing on disk`); continue; }
      if (hashDir(dest) !== e.hash) { problems++; console.log(`  ! ${name}: edited locally since install`); }
      if (!want) console.log(`  - ${name}: no longer in skills.json (remove with: remove ${name})`);
      else if (src.ref !== e.ref) console.log(`  ↑ ${name}: update available ${e.ref.slice(0, 7)} -> ${src.ref.slice(0, 7)}`);
    }
    if (existsSync(root)) {
      const unmanaged = readdirSync(root).filter((n) => !n.startsWith('.') && !lock.skills[n] && statSync(join(root, n)).isDirectory());
      if (unmanaged.length) console.log(`  unmanaged: ${unmanaged.join(', ')}`);
    }
  }
  const files = instructionFiles(resolve(o.dir));
  if (files.length) { console.log('\nInstruction files:'); problems += printLint(files); }
  return problems ? 1 : 0;
}

export function main(argv = process.argv.slice(2)) {
  const { cmd, rest, o } = parse(argv);
  if (!cmd || o.help || cmd === 'help') { console.log(HELP); return 0; }
  const m = loadManifest();
  const errs = validateManifest(m);
  if (errs.length) { console.error(`skills.json is invalid:\n  ${errs.join('\n  ')}`); return 1; }
  switch (cmd) {
    case 'list': cmdList(m); return 0;
    case 'init': cmdInit(o); return 0;
    case 'quick': cmdInit(o); return cmdInstall(m, o);
    case 'install':
    case 'update': return cmdInstall(m, o);
    case 'remove':
      if (!rest.length) throw new Error('remove needs at least one skill name');
      removeSkills(rest, roots(o), { dryRun: o['dry-run'] });
      return 0;
    case 'doctor': return cmdDoctor(m, o);
    case 'lint': {
      const files = rest.length ? rest : instructionFiles(resolve(o.dir));
      if (!files.length) { console.log('No AGENTS.md / CLAUDE.md / GEMINI.md found.'); return 0; }
      return printLint(files) ? 1 : 0;
    }
    default:
      console.error(`Unknown command "${cmd}".\n\n${HELP}`);
      return 1;
  }
}

