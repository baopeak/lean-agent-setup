# Nguồn nghiên cứu (bản gốc)

Ghi chú nghiên cứu gốc ngày 01/12/2026, giữ nguyên tiếng Anh như khi đọc trực tiếp từ trang của vendor. Bản tóm tắt tiếng Việt nằm ở [best-practices.md](best-practices.md). "Unverified" nghĩa là chỉ thấy ở kết quả tìm kiếm hoặc nguồn thứ cấp.


Scope: AGENTS.md / CLAUDE.md / GEMINI.md and Agent Skills for Claude Opus 5.5 (Claude Code), GPT-6.2 Sol (Codex), Gemini 4 Neon (Gemini CLI / Antigravity).
Method: pages fetched directly on 2026-12-01 unless marked. "Unverified" = seen only in search snippets or secondary sources, or not found.

Domain notes:
- `claude.com/blog/...` now 308-redirects to `claude.dev/blog/...` (so the claude.dev URL in the prior notes is correct).
- `developers.openai.com/codex/...` docs 308-redirect to `learn.chatgpt.com/docs/...`.
- `ai.google.dev/gemini-api/docs/prompting-strategies` 301-redirects to `aistudio.google.com/docs/prompting-strategies`.

---

## 1. Anthropic (Claude Code, Claude Opus 5.5)

### 1.1 Official sources found
| Source | URL | Date |
|---|---|---|
| How Claude remembers your project (CLAUDE.md, AGENTS.md, rules, auto memory) | https://code.claude.com/docs/en/memory | live docs, undated |
| Best practices for Claude Code | https://code.claude.com/docs/en/best-practices | live docs, undated |
| Skills in Claude Code | https://code.claude.com/docs/en/skills | live docs, undated |
| Skill authoring best practices | https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices | live docs, undated |
| Prompting Claude Opus 5.5 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5 | live docs, undated |
| Prompting best practices (all current models) | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices | live docs, undated |
| "The new rules of context engineering for Claude 5 generation models" (Thariq Shihipar) | https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/ | 2026-07-24 |
| "Using CLAUDE.md files" (older, partly superseded) | https://claude.com/blog/using-claude-md-files | 2025-11-25 |
| anthropics/skills repo (incl. `skill-creator`, `spec/agent-skills-spec.md`, `template/`) | https://github.com/anthropics/skills | last push 2026-11-16 |
| frontend-design skill referenced from the prompting docs | https://github.com/anthropics/claude-code/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md | — |

No dedicated official "claude-md" repo or CLAUDE.md cookbook was found (unverified that none exists). The authoritative "how to write CLAUDE.md" material is the memory + best-practices docs plus the July 2026 blog post.

### 1.2 CLAUDE.md: what to write (code.claude.com/docs/en/best-practices, /memory)
- Keep it to what Claude cannot work out from the code: exact test/typecheck/lint commands (incl. how to run one test file); places where code is misleading (legacy patterns not to copy, dirs that look unused but are live); decisions not in the repo; anything you have corrected twice. — best-practices "Keep CLAUDE.md short"
- Size: "target under 200 lines per CLAUDE.md file. Longer files consume more context and reduce adherence." Imports organize but "don't reduce its context cost". — /memory "Write effective instructions"
- Write verifiable instructions: "Use 2-space indentation" not "Format code properly"; "Run `npm test` before committing" not "Test your changes". — /memory
- Group under markdown headers/bullets; remove contradictions ("Claude may pick one arbitrarily"). — /memory
- When to add a line: Claude repeats a mistake, code review catches something, you retype the same correction, a new teammate would need it. Multi-step procedures or area-specific rules go to a skill or a path-scoped rule instead. — /memory "When to add to CLAUDE.md"
- Drop: architecture/file-layout descriptions ("Claude reads the repo itself"), IMPORTANT/ALL CAPS ("piling on emphasis mostly makes Claude over-apply the rule"), "think hard/be thorough" (effort is the control), "keep going / don't be lazy" (causes over-work). — best-practices "What you can stop doing" table
- "If Claude keeps ignoring a line that is in CLAUDE.md, adding IMPORTANT probably won't fix it." File too long, or the rule needs a hook. — best-practices
- Rules that can have zero exceptions belong in hooks / `permissions.deny` / managed settings, not CLAUDE.md ("CLAUDE.md is for guidelines, and Claude is allowed to decide a guideline doesn't apply"). Keep the enforced set small. — best-practices
- Blog (2026-07-24): "Keep your CLAUDE.md lightweight and briefly describe what your repo is for, but spend most of the tokens on gotchas"; "Avoid stating 'the obvious'"; move procedures to skills; give judgement not rules; don't repeat yourself; prefer code/HTML references over prose descriptions. Claude Code removed "over 80% of Claude Code's system prompt for models like Claude Opus 5 and Claude Fable 5 with no measurable loss on our coding evaluations" (evals not described).
- Tooling: `/init` (generate; "the work is mostly removing lines"), `/doctor` (suggests cuts), `/doctor prompt-audit` (flags instructions written for older models, dead references, contradictions; needs v2.1.283+), `/context all` (confirm what loaded). — best-practices, /memory
- Older 2025 blog advised including directory structure and using `#` to add memories; both superseded by the 2026 docs/blog (layout: don't; `#` replaced by auto memory). — claude.com/blog/using-claude-md-files vs. best-practices + 2026 blog
- Keep secrets out; write it as if public. — 2025 blog

### 1.3 CLAUDE.md mechanics (code.claude.com/docs/en/memory)
- Locations, load order broad → specific: managed policy (`C:\Program Files\ClaudeCode\CLAUDE.md`, `/etc/claude-code/CLAUDE.md`, `/Library/Application Support/ClaudeCode/CLAUDE.md`) → `~/.claude/CLAUDE.md` → `./CLAUDE.md` or `./.claude/CLAUDE.md` → `./CLAUDE.local.md`.
- All discovered files are concatenated, not overridden; root → cwd, so closer files are read last; `CLAUDE.local.md` appended after `CLAUDE.md` in each dir. Subdirectory CLAUDE.md files load on demand when Claude reads/edits a file there.
- `CLAUDE.local.md`: supported, personal, add to `.gitignore`; only exists in one worktree — for cross-worktree personal notes import `@~/.claude/...` instead.
- `@path` imports: relative to the importing file; absolute allowed; recursive, max depth four hops; escape spaces with `\ `; quoted paths not imported; ignored inside code spans/fences. External imports in project files trigger a one-time approval dialog.
- Block-level HTML comments are stripped before injection (free maintainer notes).
- `.claude/rules/*.md` (recursive): no frontmatter = loaded at launch like `.claude/CLAUDE.md`; `paths:` frontmatter (YAML list or comma string of globs, brace expansion OK) = loads only when Claude reads/writes/edits a matching file. `paths` is the only field read. User-level `~/.claude/rules/` load before project rules; conflicts are not resolved by precedence.
- `claudeMdExcludes` for monorepos; managed CLAUDE.md can't be excluded.
- Auto memory: `~/.claude/projects/<project>/memory/MEMORY.md`, first 200 lines or 25KB loaded; it skips anything CLAUDE.md already says.
- Hooks/permissions, not CLAUDE.md, for enforcement ("They aren't enforced configuration").

### 1.4 AGENTS.md compatibility in Claude Code (code.claude.com/docs/en/memory#agents-md)
- Claude Code v2.1.277+ reads `AGENTS.md` natively via the built-in plugin `cc-plugin-agents-md@builtin`, but by default only when no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` exists in cwd or above (`~/.claude/CLAUDE.md`, managed CLAUDE.md and `.claude/rules/` don't count).
- Setting "Project instructions": `claude-md-or-agents-md` (default) | `claude-md-and-agents-md` | `claude-md` | `managed-only`; settable via `/config` or `pluginConfigs` in user/managed settings only.
- Not read: `AGENTS.local.md`, `AGENTS.override.md`, "anything under a `.agents/` directory".
- Gotcha: adding a `CLAUDE.local.md` silently stops native AGENTS.md loading.
- Recommended pattern for one shared file: `CLAUDE.md` containing `@AGENTS.md` followed by Claude-specific lines; "Keeping the import never makes Claude read AGENTS.md twice." Symlink also works but on Windows "use the @AGENTS.md import instead" (symlinks need admin/Developer Mode and Git may check them out as text). A CLAUDE.md that merely says "read AGENTS.md" in words is not equivalent.

### 1.5 Skills in Claude Code and on the platform
- Locations: enterprise (managed dir) > personal `~/.claude/skills/<name>/SKILL.md` > project `.claude/skills/<name>/SKILL.md`; also nested `<subdir>/.claude/skills`, `--add-dir`, plugins. — code.claude.com/docs/en/skills
- `.agents/skills` is not in Claude Code's documented discovery paths (the skills page doesn't mention it; open GitHub feature requests: https://github.com/anthropics/claude-code/issues/53950, /31005). Cross-tool repos typically symlink or copy into `.claude/skills` (community practice, unverified as official).
- Claude Code follows the Agent Skills open standard (agentskills.io) and extends it: frontmatter `name, description, when_to_use, argument-hint, arguments, disable-model-invocation, user-invocable, allowed-tools, disallowed-tools, model, effort, context (fork), agent, background, hooks, paths, shell, metadata, license, compatibility`. Unknown fields ignored silently. — /skills
- Description: "Put the key use case first": `description` + `when_to_use` truncated at 1,536 chars in the listing; whole listing budget = 1% of context window, overflow drops descriptions of least-used skills first. `/skill-doctor` shows per-skill cost/usage. — /skills
- Body: "Keep SKILL.md under 500 lines"; content enters as one message and is not re-read, so write standing instructions; after compaction only first 5,000 tokens per skill, 25,000 total, are re-attached. — /skills
- Use `disable-model-invocation: true` for side-effect workflows (deploy/release). — best-practices
- Platform authoring rules (platform.claude.com/.../agent-skills/best-practices): `name` ≤64 chars, lowercase/digits/hyphens, no "anthropic"/"claude"; `description` ≤1,024 chars, third person, what + when, specific trigger terms; "Default assumption: Claude is already very smart"; match degrees of freedom to fragility; body <500 lines; references one level deep from SKILL.md; TOC for reference files >100 lines; no time-sensitive info; consistent terminology; scripts handle errors and document constants; forward slashes only; fully qualified MCP tool names `Server:tool`; build evaluations first (≥3 scenarios, baseline without skill); test on every model you'll use.
- Tension to note: anthropics/skills `skill-creator` SKILL.md says Claude tends to "undertrigger" skills and suggests making descriptions "a little bit 'pushy'", while the prompting docs say newer models over-trigger on aggressive language ("CRITICAL: You MUST use this tool when..." → "Use this tool when..."). Resolve by evals on your target model (skill-creator includes a description-optimization loop).

### 1.6 Claude Opus 5.5 specific guidance
Source: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5 and prompting best practices.
- Thinking is always on; `thinking: {"type":"disabled"}` returns 400 on Opus 5.5. Effort is "the main control"; default `medium` (Opus 5 defaulted to `high`); Opus 5.5 at `medium` matches or beats Opus 5 at `high` on coding evals. Reserve `xhigh`/`max` for measured gains. "Lowering effort reduces thinking ... more reliably than prompt instructions do."
- Remove "think carefully" lines from system prompts (replies started sooner with no clear quality decline in Anthropic's chat testing). Remove instructions asking the model to write its reasoning in the response (may trigger `reasoning_extraction` refusal).
- Existing Opus 5 prompts "should perform well without changes".
- Unattended runs: the model may end a turn with a text progress update; harness should treat text-only end_turn as a report, keep a checklist, auto-continue at most 2–3 times. An optional system-prompt paragraph that names the four unwanted early-stop patterns is provided (only for fully unattended agents).
- Progress updates arrive as `thinking` blocks (`display: "updates"` beta).
- Multi-app agents: one sentence telling it to explore broadly before acting improved completion.
- Time budgets (`elapsed 340s / 1200s`) speed multi-agent teams.
- Mark pasted text with `<pasted_content id="...">` tags + a system note for injection resistance.
- Frontend: name the specific styles to avoid; generic "avoid AI look" swaps one default for another.
- General (best-practices page): explain why behind rules (e.g. TTS ellipsis example) instead of bare "NEVER"; soften aggressive tool-trigger wording; "If in doubt, use [tool]" causes overtriggering; add explicit anti-overengineering guidance if needed.
- Emphatic language: the Opus 5.5 page itself does not discuss ALL CAPS; the guidance comes from the general prompting page (over-triggering) and Claude Code best-practices ("What you can stop doing"). The 2026-07-24 blog also has no explicit caps rule (unverified claim in secondary coverage).

---

## 2. OpenAI (Codex, GPT-6.2 Sol)

### 2.1 Model naming — confirmed
- GPT-6.2 Astra (frontier) and GPT-6.2 Sol ("efficient, versatile model for everyday work") launched 2026-11-17; API IDs `gpt-6.2-astra`, `gpt-6.2-sol`; available in Codex. — https://openai.com/index/introducing-gpt-6-2-astra-sol (date from search results + multiple outlets, e.g. https://www.marktechpost.com/2026/11/17/openai-gpt-6-2-astra-sol-release/; announcement page itself not fetched).
- Family guide (2026-10-02, later updated): GPT-6 Astra (best), GPT-6.1 Sol ("Near-Astra intelligence for a fifth of the price"), GPT-6 Luna (fast/cheap). — https://openai.com/index/practical-guide-building-gpt-6/
- No standalone "GPT-6.2 Sol prompting guide" exists; official guidance covers the GPT-6.2 family, framed around Astra.

### 2.2 Official GPT-6.x guidance
- API prompt guidance (GPT-6.2 family): https://developers.openai.com/api/docs/guides/prompt-guidance (undated). Revisit "be concise" (6.2 is more concise by default); start reasoning effort at `medium`, move `none/minimal` to `low`; "Bias towards action, and persist until you've completed the task"; "Only stop to clarify with the user if there is significant change in task scope"; "Make reasonable, reversible assumptions"; "Reuse existing logic in the user's repo"; "Skip new tests unless requested, required by the repo, or needed to catch a specific regression"; stable instructions in a first `developer` message for caching; keep prefix unchanged (6.2 drops reasoning items when history is edited). Secondary source says Sol rejects effort `none` (unverified: https://www.cometapi.com/pt/gpt-6-2-sol/).
- "Prompting GPT-6.2 in Codex": https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra (undated; applies to Astra and Sol). Ask like a colleague; "Tell it what counts as finished"; effort Medium for surveys, High for cross-system tracing, Extra High for interacting causes; "use subagents as needed"; put recurring instructions in a skill or AGENTS.md with when-they-apply guidance; AGENTS.md should hold requirements/conventions Codex can't infer and leave routine decisions to Codex ("keeps the file lean"); on shared machines limit parallel builds and clean up background jobs/temp files.
- "Rethinking skills and prompts for GPT-6 Astra": https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra (author Eric Provencher, 2026-09-11 per search results; page fetch showed no byline/date — partially unverified). Skill descriptions "as short as possible while making it clear when the model should use them"; avoid broad triggers (migration skill should load only when adding/reviewing a migration); minimal root SKILL.md routing to docs/scripts; avoid step-by-step recipes ("overly specific guidance can now hinder results"); AGENTS.md: "frequently revisit each instruction and ask yourself whether it's still needed"; don't require reading several docs before every edit; drop "run the tests" nags (model does it); explicitly grant safe workflows (e.g. rerun affected tests "without asking for approval"); remove strong "ask first" wording (model "could take it too seriously and may stop work"); "define completion before starting"; remember repo skills are also read by other models.
- "Maintaining software with the GPT-6 family": https://developers.openai.com/blog/maintaining-software-with-the-gpt-6-family (undated). Ablate a suspect AGENTS.md instruction by replaying a session with/without it and comparing quality, tool calls, tokens, cost; revisit prompts each model release.

### 2.3 AGENTS.md in Codex (https://learn.chatgpt.com/docs/agent-configuration/agents-md, undated)
- Global: `~/.codex/AGENTS.override.md` else `~/.codex/AGENTS.md` (first non-empty only); `CODEX_HOME` relocates.
- Project: walk from project root to cwd; per directory check `AGENTS.override.md`, then `AGENTS.md`, then `project_doc_fallback_filenames`; at most one file per directory; concatenated root→cwd, later (closer) overrides earlier.
- `project_doc_max_bytes` default 32 KiB for the combined chain; split into nested files or raise the limit.
- Empty files skipped; chain rebuilt each run.
- Guidance: keep rules concise; leave formatting/lint to CI; repo-wide rules at root, service rules nested.

### 2.4 Skills in Codex (https://learn.chatgpt.com/docs/build-skills, undated)
- Paths: repo `.agents/skills` in every dir from cwd up to repo root; user `$HOME/.agents/skills`; admin `/etc/codex/skills`; system (bundled `skill-creator`, `skill-installer`). Same-name skills are not merged. Symlinks followed. (`~/.codex/skills` not listed in current docs.)
- `SKILL.md` needs `name` + `description`; optional `agents/openai.yaml` (interface, `policy.allow_implicit_invocation`, dependencies such as MCP).
- Listing budget: 2% of context window (8,000 chars if unknown), descriptions shortened first then skills omitted; `skills.max_context_tokens` up to 10,000.
- Invocation: `$skill` or `/skills`; implicit by description — "Front-load the key use case and trigger words".
- Disable via `[[skills.config]] enabled=false` in `~/.codex/config.toml`; `[skills.bundled] enabled=false` per project.
- Best practices: "Keep each skill focused on one job"; "Prefer instructions over scripts unless you need deterministic behavior or external tooling"; imperative steps with explicit inputs/outputs; test trigger prompts.

---

## 3. Google (Gemini CLI / Antigravity, Gemini 4 Neon)

### 3.1 Model naming — confirmed, but it is "Gemini 4 Neon"
- Gemini 4 Neon, announced 2026-11-18 (updated 2026-11-23): mid tier between Gemini 4 Carbon (hardest, long-horizon) and Gemini 4 Hydrogen (fast); "adapted from Gemini 4 Carbon"; 1M context; available in Gemini API/AI Studio, Antigravity (Pro/Ultra), Gemini app. Gemini CLI not mentioned. — https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/ ; model card https://deepmind.google/models/model-cards/gemini-4-neon/ (2026-11-18).
- No official Neon-specific prompting guide found. The general Gemini prompt design page (https://aistudio.google.com/docs/prompting-strategies, undated) says Gemini 4 ignores custom `temperature/top_p/top_k` ("Remove ... from your request configurations"); "State your goal clearly and concisely"; "Avoid unnecessary or overly persuasive language"; put behavioral constraints/persona/format in the system instruction; for long context supply context first, question last. Gemini 4 thinking-level defaults/errors appear only in a third-party blog (unverified: https://smartscope.blog/en/blog/gemini-4-migration-api-settings-that-cause-errors-2026/).

### 3.2 Gemini CLI → Antigravity CLI transition (important for a "Gemini CLI config")
- Google blog 2026-05-19: Gemini CLI stopped serving Google AI Pro/Ultra and free Code Assist individual users on 2026-06-18; still supported for Gemini Code Assist Standard/Enterprise and paid API keys. Antigravity CLI (`agy`) keeps Agent Skills, Hooks, Subagents, Extensions (as plugins). — https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/
- So a public setup repo should target both: Gemini CLI (`.gemini/settings.json`, GEMINI.md) and Antigravity (AGENTS.md / `.agents/`).

### 3.3 Gemini CLI context files (https://geminicli.com/docs/cli/gemini-md/, undated; page carries the Antigravity replacement banner)
- Hierarchy: global `~/.gemini/GEMINI.md`; workspace dirs and their parents; JIT discovery when tools touch a dir (ancestors up to trusted root). All concatenated and sent every prompt.
- `context.fileName` accepts string or list, e.g. `{"context":{"fileName":["AGENTS.md","CONTEXT.md","GEMINI.md"]}}` — the documented way to make Gemini CLI read AGENTS.md.
- Imports: `@file.md`, relative or absolute (`@./components/instructions.md`); details in Memory Import Processor docs (limits not stated on this page).
- `/memory show`, `/memory reload` (some docs say `refresh`).
- No size or writing guidance.

### 3.4 Gemini CLI skills (https://geminicli.com/docs/cli/skills/, undated)
- Precedence low→high: built-in, extension, user (`~/.gemini/skills/` or alias `~/.agents/skills/`), workspace (`.gemini/skills/` or alias `.agents/skills/`); within a tier `.agents/skills` wins.
- Metadata injected; model calls `activate_skill`; user consent prompt; body + folder then loaded.
- `/skills enable|disable|reload`, `gemini skills install|link --scope workspace`.
- Status: tutorial page says experimental / must be enabled; skills page has no experimental marker (conflicting; check installed version).

### 3.5 Antigravity rules and skills
- Rules (https://antigravity.google/docs/rules, undated): workspace and parents up to repo root: `AGENTS.md` or `GEMINI.md`, `.agents/AGENTS.md|GEMINI.md`, `.agents/rules/*.md` (legacy `.agent/rules`); global `~/.gemini/AGENTS.md|GEMINI.md`, `~/.gemini/config/AGENTS.md|GEMINI.md`, `~/.gemini/config/rules/*.md`. All rules combined; precedence between AGENTS.md and GEMINI.md not defined. Rule files in `rules/` need frontmatter `trigger: model_decision|always_on|glob|manual` (+ `description`, `globs`) or are "silently" discarded; flat scan only. Limits: 24,000 bytes per file; 20,000-token budget for global + always_on rules, overflow turns largest files into pointers. Imports: `@[label](path)` inlines; bare `@filename` does not. Guidance: rules for constraints/invariants, skills for multi-step workflows.
- Skills (https://antigravity.google/docs/skills, undated): workspace `.agents/skills/` (+ parents to repo root; legacy `.agent/skills`); global `~/.gemini/config/skills/`; CLI also `~/.gemini/antigravity-cli/skills/`, `~/.gemini/skills/`. `description` required, `name` optional (defaults to folder). Best practices: one task per skill, specific descriptions, scripts as black boxes (check `--help` first), decision trees for complex skills.
- Migration guide (https://antigravity.google/docs/cli/gcli-migration): workspace skills must move from `.gemini/skills/` to `.agents/skills/`; GEMINI.md/AGENTS.md rules unchanged; MCP moves to `mcp_config.json`.

---

## 4. Open standards

### 4.1 AGENTS.md (https://agents.md/)
- "A simple, open format for guiding coding agents" — plain Markdown, no required fields; "README for agents".
- Suggested sections: project overview, build/test commands, code style, testing, security; plus PR/commit guidelines, deploy steps.
- Nesting: "the closest one takes precedence"; "explicit user chat prompts override everything".
- Stewarded by the Agentic AI Foundation under the Linux Foundation. Listed adopters include Codex, Jules, Gemini CLI, Copilot coding agent, Cursor, Windsurf, Zed, Warp, VS Code, Devin, Junie, Amp, Aider, goose, opencode, RooCode.
- Migration: rename + symlink old name.

### 4.2 Agent Skills (https://agentskills.io/specification; Anthropic copy at https://github.com/anthropics/skills/tree/main/spec)
- Directory `skill-name/SKILL.md` + optional `scripts/`, `references/`, `assets/`.
- Frontmatter: `name` (required, 1–64, lowercase a-z0-9 and hyphens, no leading/trailing/double hyphen, must match directory name); `description` (required, 1–1024, what + when + keywords); `license` (optional); `compatibility` (optional, ≤500 chars, "Most skills do not need" it); `metadata` (string map); `allowed-tools` (space-separated, experimental, support varies).
- Progressive disclosure: metadata ~100 tokens; body "< 5000 tokens recommended", "under 500 lines"; resources on demand; references one level deep, relative paths.
- Validate with `skills-ref validate ./my-skill` (https://github.com/agentskills/agentskills/tree/main/skills-ref).

### 4.3 Cross-tool install paths (as documented)
| Tool | Project skills | User skills | Instruction file |
|---|---|---|---|
| Claude Code | `.claude/skills/` (not `.agents/skills`) | `~/.claude/skills/` | `CLAUDE.md` (+ native `AGENTS.md` fallback v2.1.277+, or `@AGENTS.md` import) |
| Codex | `.agents/skills/` (cwd→repo root) | `~/.agents/skills/`; admin `/etc/codex/skills` | `AGENTS.md`, `AGENTS.override.md`, fallback names; 32 KiB cap |
| Gemini CLI | `.gemini/skills/` or `.agents/skills/` (wins) | `~/.gemini/skills/` or `~/.agents/skills/` | `GEMINI.md`; `context.fileName` to add `AGENTS.md` |
| Antigravity | `.agents/skills/` | `~/.gemini/config/skills/` (CLI also `~/.gemini/antigravity-cli/skills/`, `~/.gemini/skills/`) | `AGENTS.md`/`GEMINI.md`, `.agents/rules/` |

Practical implication: keep canonical skills in `.agents/skills/` (Codex, Gemini CLI, Antigravity) and expose them to Claude Code via `.claude/skills/` (copy, or symlink where the platform supports it; on Windows symlinks need Developer Mode/admin — same caveat Anthropic gives for CLAUDE.md symlinks).

---

## 5. Evidence: what helps vs hurts

### 5.1 Studies
| Study | URL | Date | Finding |
|---|---|---|---|
| Vercel, "AGENTS.md outperforms skills in our agent evals" (Jude Gao) | https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals | 2026-01-27 | Next.js 16 evals: baseline 53%; skill available 53% (not invoked in 56% of cases); skill + explicit instruction 79%; 8KB compressed docs index in AGENTS.md 100%. Index compressed 40KB→8KB with no loss. Model not named. Skills still suit user-triggered actions (upgrades/migrations). |
| Gloaguen et al., "Evaluating AGENTS.md" | https://arxiv.org/abs/2602.11988 | v1 2026-02-12, v3 2026-09-29 | Context files "do not generally improve task success rates, while increasing inference cost by over 20%". LLM-generated: −0.5% (SWE-bench Lite) / −2% (CTXbench), cost +20–23%. Developer-written: +2.4% (n.s.), cost up to +19%, significantly better than LLM-generated. Overviews don't help; useful for non-standard practices; "omitting LLM-generated context files". |
| Lulla et al., "Impact of AGENTS.md Files on the Efficiency..." | https://arxiv.org/abs/2601.20404 | 2026-01-28 (v2 03-30) | 10 repos/124 PRs: AGENTS.md associated with lower median runtime (Δ28.64%) and fewer output tokens (Δ16.58%), comparable completion. |
| Khatri, "Do Context Files Help Coding Agents? A Two-Agent Ablation" (REALM 2026) | https://arxiv.org/abs/2607.27250 | 2026-07-28 | Claude Code + Codex, 288 runs: context strategy "does not measurably move correctness"; failures are implementation skill, not missing repo knowledge; real AGENTS.md never turned a near-miss into a pass. |
| SkillsBench | https://arxiv.org/abs/2602.12670 | v1 2026-02-13, v4 2026-06-14 | Curated skills 33.9%→50.5% (+16.6pp, range +4.1 to +25.7); self-generated skills −1.3pp (v1); 1 skill +17.8, 2–3 +18.6, 4+ +5.9; "Comprehensive" skills −2.9pp; "Focused Skills with at most three modules outperform larger or exhaustive bundles"; small model + skills ≈ larger model without. |
| SWE-Skills-Bench | https://arxiv.org/abs/2603.15401 | v1 2026-03-16, v2 2026-10-27 | 98 public SWE skills: "92 of 98 skills have no statistically significant effect"; 76.6%→76.9%; helpful ones supply skipped steps (up to +17.7); harmful ones impose templates and override task instructions (down to −17.0). |
| "Signal or Noise?" (WebDev skills) | https://arxiv.org/abs/2608.23067 | 2026-08-24 | 31 public web-dev skills: Pass@2 −1.3% to −4.2%, tokens +72% to +394%, helped in only 17–36% of pairs; some models length-distracted, others content-misled; anti-pattern rules beat example-heavy content; rankings transfer poorly across models — treat a skill as a per-model hypothesis. |
| "How Well Do Agentic Skills Work in the Wild" | https://arxiv.org/abs/2604.04323 | 2026-04-06 | Gains shrink toward baseline in realistic retrieval from 34k skills; query-specific refinement recovers some (Opus 4.6 Terminal-Bench 2.0 57.7%→65.5%). |
| "@skills: Attention is all you have" | https://arxiv.org/abs/2608.12610 | 2026-08-12 | Resident descriptions leave "fewer than 100 reliable trigger slots". |
| "From Anatomy to Smells" | https://arxiv.org/abs/2607.01456 | 2026-07-01 | 238 skills: >99% of SKILL.md files have at least one "skill smell"; smells persist. |

No relevant Oct–Nov 2026 paper was found in searches (absence unverified).

### 5.2 Distilled rules

DO
1. Keep each instruction file short (Claude: under 200 lines; Codex: well under the 32 KiB chain cap; Antigravity: under 24 KB and the 20k-token always-on budget). Short files keep adherence up and cost down (2602.11988; Claude memory docs).
2. Write only what the agent can't infer: exact commands (incl. single test), non-standard conventions, misleading code, decisions outside the repo, things corrected twice (Claude best-practices; Codex 6.2 guide; 2602.11988).
3. Write instructions people can check, in plain wording, with the reason when it isn't obvious (Anthropic prompting best practices).
4. Use one canonical AGENTS.md; `CLAUDE.md` = `@AGENTS.md` + Claude-only lines (import, not symlink, for Windows users); Gemini CLI `context.fileName: ["AGENTS.md","GEMINI.md"]`; Antigravity reads AGENTS.md natively.
5. Put area-specific rules in scoped files (`.claude/rules` with `paths:`, nested AGENTS.md, Antigravity `glob` rules), and procedures in skills.
6. Enforce zero-exception rules with hooks/deny rules/CI, not prose.
7. State the definition of done and pre-authorize safe actions (run local tests, rerun affected tests) (OpenAI GPT-6 blog; Codex 6.2 guide).
8. For framework/API knowledge the model lacks, prefer a compact always-loaded index pointing to retrievable docs over a skill that may not trigger (Vercel).
9. Skills: one job each, small set (≤3 relevant per task), description short, third person, key use case and trigger words first, body <500 lines / <5k tokens, references one level deep, deterministic steps as scripts with good errors (SkillsBench; Anthropic/OpenAI/agentskills docs).
10. Curate human-written skills; evaluate each against a no-skill baseline and a length-matched control, per target model (SkillsBench; 2608.23067; Anthropic "build evaluations first").
11. Re-audit every model release (`/doctor prompt-audit`; OpenAI "revisit each instruction"; ablation replay from OpenAI maintenance blog).
12. Control thinking via effort settings, not prompt text (Opus 5.5: default medium; GPT-6.2: start medium).

DON'T
1. Don't ship LLM-generated (`/init`-as-is) context files; prune them hard (2602.11988; Claude best-practices "the work is mostly removing lines").
2. Don't write repo overviews/architecture/file trees (2602.11988; Claude best-practices table).
3. Don't use IMPORTANT/CRITICAL/ALL CAPS/"YOU MUST" or "if in doubt, use X" — causes over-application/over-triggering on current Claude models; strong "ask first" wording makes GPT-6 stop early.
4. Don't add "think hard", "be thorough", "keep going/don't be lazy", "always run tests" nags — the models do it; these cause over-work (Claude best-practices; OpenAI GPT-6 blog).
5. Don't duplicate the same instruction across files/tool descriptions (Claude 5 context-engineering blog).
6. Don't install large generic skill packs: most public skills have no significant effect, some hurt, and each description costs context every turn (SWE-Skills-Bench; 2608.23067; @skills; Claude `/skill-doctor`).
7. Don't write long step-by-step recipes or example-heavy/template-imposing skills; harmful skills override task instructions (SWE-Skills-Bench; 2608.23067; OpenAI GPT-6 blog).
8. Don't make skill descriptions broad ("whenever working with databases") (OpenAI GPT-6 blog).
9. Don't put secrets or time-sensitive statements in instruction files (Claude 2025 blog; platform skill best practices).
10. Don't add a `CLAUDE.local.md` in an AGENTS.md-only repo without switching the Project-instructions setting (it disables native AGENTS.md loading).

Caveat: the evidence base is mixed. Context files mostly change cost/efficiency, not correctness; skills help when curated, focused, and relevant to the task, and often do nothing or harm when generic. Treat every line and every skill as something to keep only if an eval shows it helps.
