import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative } from 'node:path';

/**
 * Where each agent looks for skills, per vendor docs (2026-12-01):
 * - Claude Code reads only .claude/skills (project) and ~/.claude/skills (user).
 * - Codex reads .agents/skills (cwd up to repo root) and ~/.agents/skills.
 * - Gemini CLI reads .agents/skills / ~/.agents/skills (alias that wins over .gemini/skills).
 * - Antigravity reads .agents/skills (project) and ~/.gemini/config/skills (user).
 * Several agents share a folder, so roots are de-duplicated before install.
 */
export const TARGETS = {
  claude: { user: () => join(homedir(), '.claude', 'skills'), project: (dir) => join(dir, '.claude', 'skills') },
  codex: { user: () => join(homedir(), '.agents', 'skills'), project: (dir) => join(dir, '.agents', 'skills') },
  gemini: { user: () => join(homedir(), '.agents', 'skills'), project: (dir) => join(dir, '.agents', 'skills') },
  antigravity: { user: () => join(homedir(), '.gemini', 'config', 'skills'), project: (dir) => join(dir, '.agents', 'skills') },
};

export const LOCK_FILE = '.lean-agent-setup.lock.json';

export function cacheDir() {
  const base = process.env.LEAN_AGENT_CACHE || join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'lean-agent-setup');
  return join(base, 'repos');
}

function git(args, cwd) {
  return execFileSync('git', args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' }).trim();
}

/**
 * Check out only the needed paths of repo@ref into the cache.
 * Partial clone + sparse checkout keeps large repos (hyperframes) cheap.
 */
export function fetchSource(repo, ref, paths, log = () => {}) {
  const dir = join(cacheDir(), repo.replace('/', '__'));
  if (!existsSync(join(dir, '.git'))) {
    mkdirSync(dir, { recursive: true });
    git(['init', '--quiet'], dir);
    git(['remote', 'add', 'origin', `https://github.com/${repo}.git`], dir);
    git(['config', 'core.sparseCheckout', 'true'], dir);
  }
  git(['sparse-checkout', 'set', '--no-cone', ...paths.map((p) => `/${p}/`), '/LICENSE*', '/license*'], dir);
  let have = '';
  try { have = git(['rev-parse', 'HEAD'], dir); } catch { /* empty repo */ }
  if (have !== ref) {
    log(`  fetching ${repo}@${ref.slice(0, 7)}`);
    git(['fetch', '--quiet', '--depth', '1', '--filter=blob:none', 'origin', ref], dir);
    git(['checkout', '--quiet', '--force', ref], dir);
  } else {
    git(['checkout', '--quiet', '--force', ref], dir);
  }
  return dir;
}

export function hashDir(dir) {
  const h = createHash('sha256');
  const walk = (d) => {
    for (const name of readdirSync(d).sort()) {
      if (name === '.git' || (d === dir && name === 'LICENSE.upstream')) continue;
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else h.update(relative(dir, p).replaceAll('\\', '/')).update('\0').update(readFileSync(p)).update('\0');
    }
  };
  walk(dir);
  return h.digest('hex').slice(0, 16);
}

export function readLock(root) {
  const f = join(root, LOCK_FILE);
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : { skills: {} };
}

function writeLock(root, lock) {
  writeFileSync(join(root, LOCK_FILE), JSON.stringify(lock, null, 2) + '\n');
}

function timestamp() {
  return new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '');
}

/** Backups live next to the skills folder, not inside it, so agents never load a stale copy. */
function backup(root, name) {
  const dir = join(dirname(root), '.skill-backups');
  mkdirSync(dir, { recursive: true });
  const to = join(dir, `${name}-${timestamp()}`);
  renameSync(join(root, name), to);
  return to;
}

/**
 * Install resolved skills into every target root.
 * A folder this tool did not create is left alone unless force=true, and then it is moved to ../.skill-backups/, never deleted.
 */
export function installSkills(selected, roots, { dryRun = false, force = false, log = console.log } = {}) {
  const bySource = new Map();
  for (const s of selected) {
    const key = `${s.repo}@${s.ref}`;
    if (!bySource.has(key)) bySource.set(key, []);
    bySource.get(key).push(s);
  }
  const report = { installed: [], unchanged: [], skipped: [] };
  const checkouts = new Map();
  if (!dryRun) {
    for (const [key, list] of bySource) {
      const [repo, ref] = key.split('@');
      checkouts.set(key, fetchSource(repo, ref, list.map((s) => s.path), log));
    }
  }
  for (const root of roots) {
    const lock = readLock(root);
    if (!dryRun) mkdirSync(root, { recursive: true });
    for (const s of selected) {
      const dest = join(root, s.name);
      const owned = Boolean(lock.skills[s.name]);
      if (dryRun) { log(`  would install ${s.name} -> ${dest}`); continue; }
      const src = join(checkouts.get(`${s.repo}@${s.ref}`), s.path);
      if (!existsSync(join(src, 'SKILL.md'))) throw new Error(`${s.repo}@${s.ref.slice(0, 7)} has no SKILL.md at ${s.path}`);
      const hash = hashDir(src);
      if (existsSync(dest) && !owned) {
        if (!force) { report.skipped.push(`${dest} (exists, not installed by this tool; use --force to move it to .skill-backups and replace)`); continue; }
        log(`  ${s.name}: existing folder moved to ${backup(root, s.name)}`);
      }
      if (owned && existsSync(dest)) {
        const local = hashDir(dest);
        if (lock.skills[s.name].hash === hash && local === hash) { report.unchanged.push(dest); continue; }
        if (local !== lock.skills[s.name].hash) {
          log(`  ${s.name}: local edits found, kept a copy at ${backup(root, s.name)}`);
        }
      }
      rmSync(dest, { recursive: true, force: true });
      cpSync(src, dest, { recursive: true });
      const checkout = checkouts.get(`${s.repo}@${s.ref}`);
      const lic = readdirSync(checkout).find((f) => /^licen[cs]e/i.test(f));
      if (lic && !readdirSync(dest).some((f) => /^licen[cs]e/i.test(f))) cpSync(join(checkout, lic), join(dest, 'LICENSE.upstream'));
      lock.skills[s.name] = { repo: s.repo, ref: s.ref, path: s.path, license: s.license, hash, installedAt: new Date().toISOString() };
      report.installed.push(dest);
    }
    if (!dryRun) writeLock(root, lock);
  }
  return report;
}

/** Remove skills this tool installed. Never touches folders absent from the lock. */
export function removeSkills(names, roots, { dryRun = false, log = console.log } = {}) {
  for (const root of roots) {
    const lock = readLock(root);
    for (const name of names) {
      if (!lock.skills[name]) continue;
      log(`  ${dryRun ? 'would remove' : 'removing'} ${join(root, name)}`);
      if (!dryRun) { rmSync(join(root, name), { recursive: true, force: true }); delete lock.skills[name]; }
    }
    if (!dryRun && existsSync(root)) writeLock(root, lock);
  }
}
