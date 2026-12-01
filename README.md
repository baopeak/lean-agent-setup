# lean-agent-setup

**Bộ khởi tạo gọn cho Claude Code, Codex, Gemini CLI và Antigravity, biên tập lại cho thế hệ model mới nhất: Claude Opus 5.5, GPT-6.2 Sol và Gemini 4 Neon.**

[![ci](https://github.com/baopeak/lean-agent-setup/actions/workflows/ci.yml/badge.svg)](https://github.com/baopeak/lean-agent-setup/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![skills: MIT only](https://img.shields.io/badge/skills-MIT%20only-blue.svg)

Một lệnh là dự án của bạn có một file chỉ dẫn chung cho cả bốn agent và một bộ skill nhỏ, có license rõ, đã ghim phiên bản. Không hook chạy ngầm, không telemetry, không cài gì sau lưng bạn.

```bash
npx --allow-git=all github:baopeak/lean-agent-setup quick
```

---

## Vì sao lại "gọn"

Model đời mới đã tự làm được phần lớn những gì các bộ kit lớn từng phải dạy. Đổ thêm prompt và skill vào lúc này thường chỉ tốn token:

- **Anthropic bỏ hơn 80% system prompt của Claude Code** cho model đời 5 mà không mất điểm trên eval coding nội bộ ([blog, 07/2026](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/)).
- **92/98 skill SWE công khai không có tác dụng đo được** ([SWE-Skills-Bench](https://arxiv.org/abs/2603.15401)). Chèn skill web-dev công khai làm điểm giảm 1,3–4,2 và token tăng 72–394% ([2608.23067](https://arxiv.org/abs/2608.23067)).
- **File AGENTS.md do LLM tự sinh làm tỷ lệ thành công giảm và chi phí tăng khoảng 20%** ([2602.11988](https://arxiv.org/abs/2602.11988)). File do người viết, ngắn, đúng trọng tâm thì khác.
- Ngược lại, **skill được tuyển chọn cho việc chuyên biệt vẫn nâng tỷ lệ giải từ 33,9% lên 50,5%** ([SkillsBench](https://arxiv.org/abs/2602.12670)), miễn là ít (2–3 skill mỗi việc) và mang thứ model không tự có.

Repo này làm đúng hai việc đó: một AGENTS.md ngắn do bạn viết, và vài skill thật sự đáng giữ. Toàn bộ bằng chứng ở [docs/research.md](docs/research.md) và [docs/best-practices.md](docs/best-practices.md).

## Biên tập lại cho model mới nhất

Mọi template và quy tắc lint ở đây được viết lại theo hướng dẫn chính thức tháng 11–12/2026 của cả ba vendor:

| | Claude Opus 5.5 | GPT-6.2 Sol | Gemini 4 Neon |
|---|---|---|---|
| File chỉ dẫn | `CLAUDE.md` = `@AGENTS.md` (import, không symlink) | `AGENTS.md`, global `~/.codex/AGENTS.md` | `AGENTS.md` (Antigravity), `context.fileName` (Gemini CLI) |
| Giới hạn | Dưới 200 dòng mỗi file | Cả chuỗi tối đa 32 KiB | 24.000 byte mỗi file rule |
| Skill | `.claude/skills/` | `.agents/skills/` | `.agents/skills/` |
| Bỏ đi | IMPORTANT/MUST viết hoa, "think hard", cây thư mục | "Hỏi trước" viết quá mạnh, công thức từng bước | Lời lẽ thúc ép, `temperature`/`top_p` tự đặt |
| Thêm vào | Lệnh chính xác, chỗ code dễ hiểu nhầm | Thế nào là "xong", việc được làm không cần hỏi | Mục tiêu rõ, tài liệu trước câu hỏi |

Linter đi kèm (`lean-agent-setup lint`) bắt đúng những lỗi trên: chữ hoa thúc ép, câu nhồi chữ ("you are an expert", "think step by step", "always run tests"), file quá dài, import hỏng, secret lọt vào file, CLAUDE.md không import AGENTS.md.

## Bắt đầu trong 30 giây

Cần Node 20+ và git.

```bash
# Trong thư mục dự án: tạo AGENTS.md, CLAUDE.md, .gemini/settings.json và cài skill lõi
npx --allow-git=all github:baopeak/lean-agent-setup quick

# Thêm skill cho frontend và backend
npx --allow-git=all github:baopeak/lean-agent-setup install --profiles core,frontend,backend

# Cài cho mọi dự án (thư mục home) thay vì một dự án
npx --allow-git=all github:baopeak/lean-agent-setup install --scope user

# Tạo bộ chỉ dẫn global: ~/.codex/AGENTS.md, ~/.claude/CLAUDE.md, ~/.gemini/AGENTS.md
npx --allow-git=all github:baopeak/lean-agent-setup init --scope user

# Kiểm tra: skill nào lệch phiên bản, bị sửa tay, file chỉ dẫn có vấn đề gì
npx --allow-git=all github:baopeak/lean-agent-setup doctor
```

Từ npm 12, `npx` mặc định từ chối tải package từ git, nên cần cờ `--allow-git=all`. Không muốn bật cờ đó thì clone về:

```bash
git clone https://github.com/baopeak/lean-agent-setup ~/lean-agent-setup
node ~/lean-agent-setup/scripts/setup.mjs quick --dir .
```

Sau `quick`, mở `AGENTS.md` và điền các dòng `TODO`: lệnh test, chỗ code dễ gây hiểu nhầm, quy ước riêng. Chỉ thế thôi.

## Có gì trong bộ

| Profile | Skill | Nguồn | License |
|---|---|---|---|
| `core` | `grilling`, `research`, `diagnosing-bugs`, `tdd`, `codebase-design`, `handoff`, `writing-for-agents` | [mattpocock/skills](https://github.com/mattpocock/skills) | MIT |
| `frontend` | `vercel-react-best-practices`, `vercel-composition-patterns`, `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT |
| | `ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | MIT |
| `backend` | `supabase-postgres-best-practices`, `supabase` | [supabase/agent-skills](https://github.com/supabase/agent-skills) | MIT |
| | `security-and-hardening`, `performance-optimization` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | MIT |

**Mọi skill bộ cài đưa vào máy bạn đều là MIT**, có test trong CI để giữ điều đó. Bộ cài không đóng gói lại skill mà tải thẳng từ repo gốc tại commit đã ghim, chép kèm file LICENSE gốc. Bảng đầy đủ với link tới đúng commit, lý do chọn từng skill và skill nó thay thế: [docs/skills.md](docs/skills.md).

**Không cài vì không phải MIT** (vẫn là mã nguồn mở tốt; tự cài từ vendor nếu bạn chấp nhận license của họ):

| Repo | License | Gồm |
|---|---|---|
| [anthropics/skills](https://github.com/anthropics/skills) | Apache-2.0 | `docx`, `pdf`, `pptx`, `xlsx`, `frontend-design`, `webapp-testing`, `skill-creator`, `mcp-builder`. Trong Claude Code: `/plugin marketplace add anthropics/skills` |
| [cloudflare/skills](https://github.com/cloudflare/skills) | Apache-2.0 | `cloudflare`, `wrangler`, `workers-best-practices`, `durable-objects`, `web-perf` |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | Apache-2.0 | `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use` |
| [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) | Apache-2.0 | `agent-browser` |

**Loại hẳn:** AgentKit `ak-*` (Proprietary / All Rights Reserved), `remotion-dev/skills` (không có license OSI), `trailofbits/skills` (CC-BY-SA, điều khoản share-alike).

## Quy trình research → plan → code → fix → test

| Bước | Dùng gì | Thay cho |
|---|---|---|
| Research | Giao trực tiếp; cần ghi chú có trích dẫn thì `research` | `ak:research` |
| Plan | Plan mode, rồi `grilling` để soi lỗ hổng | `ak:plan`, `ak:brainstorm` |
| Code | Duyệt plan và để model làm; việc lớn chia subagent hoặc worktree | `ak:cook` |
| Fix | `diagnosing-bugs`: chứng minh nguyên nhân trước khi sửa | `ak:fix`, `ak:debug` |
| Test | `tdd`: red→green tại các seam đã thống nhất | `ak:test` |
| Bàn giao | `handoff` | `ak:handoff` |

Chọn mức quy trình theo cỡ việc và cách lưu plan thành file: [docs/process.md](docs/process.md).

## Tự cập nhật, nhưng không tự ý

- **Ghim theo commit.** Mỗi nguồn trong [`skills.json`](skills.json) ghim một SHA đầy đủ, không bao giờ trỏ tới nhánh.
- **Mỗi thứ Hai**, workflow [`update-skills`](.github/workflows/update-skills.yml) kéo commit mới nhất của từng nguồn. Nguồn chỉ được nâng khi **license vẫn đúng** và **mọi SKILL.md vẫn còn ở đúng chỗ**; không đạt thì giữ bản cũ và ghi lý do. Kết quả mở thành pull request, kèm link diff tới từng repo upstream.
- **CI** ([`ci.yml`](.github/workflows/ci.yml)) chạy trên Ubuntu, Windows và macOS: kiểm manifest với upstream (tên skill phải trùng tên thư mục theo spec), unit test, cài thật từ GitHub, lint template và kiểm catalog có khớp manifest không.
- **Release** ([`release.yml`](.github/workflows/release.yml)): khi manifest đổi trên `main`, tự gắn tag CalVer (`v2026.12.01`) và đăng release notes từ CHANGELOG.
- Phía bạn: `git pull` (hoặc chạy lại `npx`) rồi `update`. Skill bạn đã sửa tay được chép sang `.skill-backups/` trước khi thay; thư mục không do bộ cài tạo ra thì không bị động tới.

> Để PR cập nhật tự chạy CI, thêm một fine-grained token có quyền `contents` và `pull-requests: write` vào secret `UPDATE_TOKEN`. GitHub không chạy workflow cho PR tạo bằng `GITHUB_TOKEN` mặc định.

## Toàn bộ lệnh

```text
quick                 init + cài skill lõi cho dự án hiện tại
init                  tạo AGENTS.md, CLAUDE.md, .gemini/settings.json (không ghi đè file có sẵn)
init --scope user     tạo ~/.codex/AGENTS.md, ~/.claude/CLAUDE.md, ~/.gemini/AGENTS.md
install | update      cài hoặc cập nhật skill theo skills.json
remove <tên...>       gỡ skill do bộ cài tạo ra
list                  liệt kê profile, skill, nguồn, license
doctor                so skill đã cài với manifest và lint file chỉ dẫn
lint [file...]        lint AGENTS.md / CLAUDE.md / GEMINI.md

--scope user|project      mặc định project
--dir <path>              thư mục dự án, mặc định thư mục hiện tại
--agents <list>           claude,codex,gemini,antigravity (mặc định: cả bốn)
--profiles <list>         core,frontend,backend
--skills <list>           thêm skill lẻ theo tên
--force                   thay thư mục không do bộ cài tạo (bản cũ chuyển sang .skill-backups)
--dry-run                 chỉ in ra sẽ làm gì
```

## Muốn dùng quy trình đầy đủ hơn?

Repo này cố ý nhỏ. Nếu bạn thích một phương pháp trọn gói, hãy cài nguyên plugin của tác giả thay vì trộn vào đây, để không có hai quy trình chồng lên nhau:

- [obra/superpowers](https://github.com/obra/superpowers) (MIT): brainstorm → plan → TDD → review, có trong marketplace chính thức của Claude Code.
- [anthropics/skills](https://github.com/anthropics/skills): `/plugin marketplace add anthropics/skills` trong Claude Code.

## Đóng góp

Thêm một skill:
1. Thêm entry vào `skills.json` (nguồn ghim SHA đầy đủ, license MIT, nêu `why` và profile).
2. `node scripts/validate.mjs --remote && node --test "tests/*.test.mjs" && node scripts/gen-catalog.mjs`
3. Mở PR, nói rõ skill chặn được lỗi nào mà model tự làm sai. "Nhiều sao" không phải lý do đủ.

Tiêu chí đầy đủ ở [docs/research.md](docs/research.md#5-tiêu-chí-chọn-skill-cho-repo-này).

## License

Mã nguồn, template và tài liệu của repo: [MIT](LICENSE). Mỗi skill giữ license của repo gốc; bộ cài không đóng gói lại skill mà tải trực tiếp từ upstream tại commit đã ghim.
