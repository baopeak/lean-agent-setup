# Skill catalog

Generated from `skills.json` (version 2026.12.01) by `node scripts/gen-catalog.mjs`. Do not edit by hand.

Every skill this tool installs is **MIT**-licensed.

## Sources

| Source | License | Pinned commit |
|---|---|---|
| [mattpocock/skills](https://github.com/mattpocock/skills) | MIT | [`fe3b143`](https://github.com/mattpocock/skills/tree/fe3b143d813e0d9f0b22531e4e4c5f239745d643) |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | MIT | [`e997ac5`](https://github.com/addyosmani/agent-skills/tree/e997ac5b9a74eab332d5e9793bb38a38c8cfdd74) |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT | [`5a37a63`](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb) |
| [supabase/agent-skills](https://github.com/supabase/agent-skills) | MIT | [`c9be0e9`](https://github.com/supabase/agent-skills/tree/c9be0e931b7930f7d02126d04774d904c381e7d7) |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | MIT | [`8dcc92c`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/8dcc92c1970fa40d204dcdcce42bda9862371501) |

## `core`

Every project: plan stress-test, research notes, bug diagnosis, TDD, handoff, instruction writing.

| Skill | Where it comes from | License | Replaces | Why it is here |
|---|---|---|---|---|
| `grilling` | [mattpocock/skills/skills/productivity/grilling](https://github.com/mattpocock/skills/tree/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/productivity/grilling) | MIT | ak:brainstorm, ak:plan (review step) | Interviews you until the plan has no open questions. Use after plan mode, before code. |
| `research` | [mattpocock/skills/skills/engineering/research](https://github.com/mattpocock/skills/tree/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/research) | MIT | ak:research | Background agent reads primary sources and writes a cited Markdown note into the repo. |
| `diagnosing-bugs` | [mattpocock/skills/skills/engineering/diagnosing-bugs](https://github.com/mattpocock/skills/tree/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/diagnosing-bugs) | MIT | ak:fix, ak:debug | Reproduce, isolate, prove the cause, then fix. ~990k installs on skills.sh. |
| `tdd` | [mattpocock/skills/skills/engineering/tdd](https://github.com/mattpocock/skills/tree/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/tdd) | MIT | ak:test | Red-green loop at agreed seams; rules against tautological and implementation-coupled tests. Requires `codebase-design`. |
| `codebase-design` | [mattpocock/skills/skills/engineering/codebase-design](https://github.com/mattpocock/skills/tree/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/codebase-design) | MIT | – | Shared vocabulary (seams, deep modules) that tdd calls into. |
| `handoff` | [mattpocock/skills/skills/productivity/handoff](https://github.com/mattpocock/skills/tree/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/productivity/handoff) | MIT | ak:handoff | Compacts the session into a document another agent or runtime can pick up. |
| `writing-for-agents` | [mattpocock/skills/skills/productivity/writing-for-agents](https://github.com/mattpocock/skills/tree/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/productivity/writing-for-agents) | MIT | – | Guidance for editing AGENTS.md, CLAUDE.md and skills. |

## `frontend`

React/Next.js and UI work.

| Skill | Where it comes from | License | Replaces | Why it is here |
|---|---|---|---|---|
| `vercel-react-best-practices` | [vercel-labs/agent-skills/skills/react-best-practices](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/react-best-practices) | MIT | ak:react-best-practices | Vendor-maintained React/Next.js performance rules. |
| `vercel-composition-patterns` | [vercel-labs/agent-skills/skills/composition-patterns](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/composition-patterns) | MIT | – | React composition patterns from Vercel. |
| `web-design-guidelines` | [vercel-labs/agent-skills/skills/web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/web-design-guidelines) | MIT | – | Reviews UI code against Vercel's Web Interface Guidelines. |
| `ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill/.claude/skills/ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/8dcc92c1970fa40d204dcdcce42bda9862371501/.claude/skills/ui-ux-pro-max) | MIT | ak:ui-ux-pro-max | Searchable local design data (palettes, fonts, UX rules). Upstream fixes the palette column bug found in the AK copy. |
| `performance-optimization` | [addyosmani/agent-skills/skills/performance-optimization](https://github.com/addyosmani/agent-skills/tree/e997ac5b9a74eab332d5e9793bb38a38c8cfdd74/skills/performance-optimization) | MIT | – | Measure-first performance workflow with patterns. |

## `backend`

Postgres/Supabase, security and performance checklists.

| Skill | Where it comes from | License | Replaces | Why it is here |
|---|---|---|---|---|
| `supabase-postgres-best-practices` | [supabase/agent-skills/skills/supabase-postgres-best-practices](https://github.com/supabase/agent-skills/tree/c9be0e931b7930f7d02126d04774d904c381e7d7/skills/supabase-postgres-best-practices) | MIT | ak:databases | Postgres rules from Supabase engineering. |
| `supabase` | [supabase/agent-skills/skills/supabase](https://github.com/supabase/agent-skills/tree/c9be0e931b7930f7d02126d04774d904c381e7d7/skills/supabase) | MIT | – | Supabase platform knowledge (auth, RLS, edge functions). |
| `security-and-hardening` | [addyosmani/agent-skills/skills/security-and-hardening](https://github.com/addyosmani/agent-skills/tree/e997ac5b9a74eab332d5e9793bb38a38c8cfdd74/skills/security-and-hardening) | MIT | – | OWASP-style checklist with worked patterns. |
| `performance-optimization` | [addyosmani/agent-skills/skills/performance-optimization](https://github.com/addyosmani/agent-skills/tree/e997ac5b9a74eab332d5e9793bb38a38c8cfdd74/skills/performance-optimization) | MIT | – | Measure-first performance workflow with patterns. |

## Not installed: non-MIT upstreams

Good skills that are not MIT. Install them from the vendor if you accept their license.

| Repo | License | Skills |
|---|---|---|
| [anthropics/skills](https://github.com/anthropics/skills) | Apache-2.0 | `docx`, `pdf`, `pptx`, `xlsx`, `frontend-design`, `webapp-testing`, `skill-creator`, `mcp-builder` |
| [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) | Apache-2.0 | `agent-browser` |
| [cloudflare/skills](https://github.com/cloudflare/skills) | Apache-2.0 | `cloudflare`, `wrangler`, `workers-best-practices`, `durable-objects`, `web-perf` |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | Apache-2.0 | `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use` |

## Left out on purpose

| Source | Reason |
|---|---|
| AgentKit (ak-*) | Proprietary / All Rights Reserved |
| remotion-dev/skills | No OSI license in repo (Remotion company license) |
| trailofbits/skills | CC-BY-SA-4.0 (share-alike, not MIT) |
| Apache-2.0 sources | Not MIT. Listed under optionalUpstream with their official install route; this tool does not install them. |
