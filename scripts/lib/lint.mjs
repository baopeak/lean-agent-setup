import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve, basename } from 'node:path';
import { homedir } from 'node:os';

// Limits come from the vendors' own docs; see docs/best-practices.md.
export const LIMITS = {
  warnLines: 200, // Anthropic: keep each CLAUDE.md under ~200 lines.
  maxBytes: 24000, // Antigravity caps each rule file at 24,000 bytes; Codex truncates the whole chain past 32 KiB.
  maxShouting: 3, // Newer models over-apply ALL-CAPS imperatives.
};

const SHOUTING = /\b(MUST|NEVER|ALWAYS|IMPORTANT|CRITICAL|MANDATORY|REQUIRED|DO NOT)\b/g;
const FILLER = [
  [/you are an? (expert|senior|world[- ]class)/i, 'Persona lines do not add capability; state the project facts instead.'],
  [/think step[- ]by[- ]step/i, 'Current models reason adaptively; remove "think step by step".'],
  [/write (clean|good|high[- ]quality) code/i, 'Generic quality advice; replace with a concrete, checkable rule.'],
  [/follow (the )?best practices/i, 'Name the practice and how to check it, or drop the line.'],
  [/if you (are unsure|don't know).{0,40}(ask|guess)/i, 'Models already ask when blocked; keep only project-specific escalation rules.'],
  [/\b(think (hard|harder|carefully)|be thorough)\b/i, 'Effort settings control thinking; prompt nags cause over-work.'],
  [/\b(keep going|don't be lazy|do not stop until)\b/i, 'Persistence nags cause over-work on current models; state what "done" means instead.'],
  [/\bif in doubt,? use\b/i, '"If in doubt, use X" makes current models over-trigger X.'],
  [/\balways run (the )?tests\b/i, 'Models run tests by default; say which command and what counts as passing.'],
];
const SECRETS = [
  /\bsk-(ant-|proj-)?[A-Za-z0-9_-]{20,}/,
  /\bgh[pousr]_[A-Za-z0-9]{30,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bxox[abpr]-[A-Za-z0-9-]{10,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
];

/**
 * Lint one instruction file (AGENTS.md, CLAUDE.md, GEMINI.md).
 * Returns [{level: 'error'|'warn', line, message}].
 */
export function lintInstructionText(text, { file = 'AGENTS.md', exists = existsSync } = {}) {
  const out = [];
  const lines = text.split(/\r?\n/);
  const bytes = Buffer.byteLength(text, 'utf8');
  if (lines.length > LIMITS.warnLines) out.push({ level: 'warn', line: 0, message: `${lines.length} lines; aim for under ${LIMITS.warnLines}. Move rarely needed detail into linked docs or skills.` });
  if (bytes > LIMITS.maxBytes) out.push({ level: 'error', line: 0, message: `${bytes} bytes; Antigravity drops rule files over ${LIMITS.maxBytes} bytes and Codex truncates the chain at 32 KiB.` });

  let inFence = false;
  let inComment = false;
  let shouting = 0;
  lines.forEach((raw, i) => {
    const n = i + 1;
    for (const re of SECRETS) if (re.test(raw)) out.push({ level: 'error', line: n, message: 'Looks like a secret. Reference the variable name instead.' });
    if (/^\s*(```|~~~)/.test(raw)) { inFence = !inFence; return; }
    if (inFence) return;
    // HTML comments are maintainer notes (Claude strips them before loading), so style rules skip them.
    if (inComment || /^\s*<!--/.test(raw)) {
      inComment = !raw.includes('-->');
      return;
    }
    if (/\bTODO\b/.test(raw)) out.push({ level: 'warn', line: n, message: 'Unfilled template line (TODO).' });
    const prose = raw.replace(/`[^`]*`/g, '');
    shouting += (prose.match(SHOUTING) ?? []).length;
    for (const [re, msg] of FILLER) if (re.test(prose)) out.push({ level: 'warn', line: n, message: msg });
    const imp = /^\s*@(\S+)\s*$/.exec(raw);
    if (imp) {
      const target = imp[1].startsWith('~') ? resolve(homedir(), imp[1].slice(2)) : resolve(dirname(file), imp[1]);
      if (!exists(target)) out.push({ level: 'error', line: n, message: `Import target not found: ${imp[1]}` });
    }
  });
  if (shouting > LIMITS.maxShouting) out.push({ level: 'warn', line: 0, message: `${shouting} ALL-CAPS imperatives (MUST/NEVER/...). Newer models follow plain wording and over-apply shouted rules; keep caps for the one or two true hard limits.` });

  if (basename(file).toUpperCase() === 'CLAUDE.MD') {
    const agents = resolve(dirname(file), 'AGENTS.md');
    const imports = /^\s*@\S*AGENTS\.md\s*$/m.test(text);
    if (exists(agents) && !imports) out.push({ level: 'warn', line: 0, message: 'AGENTS.md sits next to this file but is not imported. Add "@AGENTS.md" so both agents read one source.' });
    if (imports && lines.filter((l) => l.trim()).length > 40) out.push({ level: 'warn', line: 0, message: 'CLAUDE.md imports AGENTS.md but also has 40+ lines of its own. Keep only Claude-specific notes here.' });
  }
  return out;
}

export function lintInstructionFile(file) {
  return lintInstructionText(readFileSync(file, 'utf8'), { file });
}
