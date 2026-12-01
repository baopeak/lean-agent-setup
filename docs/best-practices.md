# Best practice cho Opus 5.5, GPT-6.2 Sol và Gemini 4 Neon

Cập nhật 01/12/2026. Mọi ý đều lấy từ tài liệu chính thức của vendor hoặc nghiên cứu công khai. Link đầy đủ và trích dẫn gốc nằm ở [sources.md](sources.md).

## Tóm tắt trong 12 dòng

1. **Một file chung.** `AGENTS.md` là bản duy nhất. `CLAUDE.md` chỉ có `@AGENTS.md` cộng vài dòng riêng cho Claude. Gemini CLI đọc nó qua `context.fileName`; Antigravity và Codex đọc trực tiếp.
2. **Ngắn.** Claude khuyên dưới 200 dòng mỗi file. Codex cắt cả chuỗi AGENTS.md ở 32 KiB. Antigravity bỏ file rule lớn hơn 24.000 byte.
3. **Chỉ ghi điều agent không tự suy ra được:** lệnh chính xác (kể cả cách chạy một file test), chỗ code dễ gây hiểu nhầm, quy ước khác thường, quyết định nằm ngoài repo, lỗi đã phải sửa hai lần.
4. **Không mô tả kiến trúc hay cây thư mục.** Agent tự đọc repo. Nghiên cứu 2602.11988 thấy phần tổng quan không giúp gì.
5. **Không dùng file do `/init` hay LLM sinh ra mà chưa cắt gọt.** Tỷ lệ thành công giảm 0,5–2%, chi phí tăng khoảng 20%.
6. **Viết câu bình thường, nêu lý do.** Bỏ IMPORTANT, MUST, CRITICAL viết hoa: Claude đời mới áp dụng quá đà, GPT-6 dễ dừng việc sớm khi gặp "hỏi trước" viết quá mạnh.
7. **Bỏ các câu thúc ép:** "think hard", "be thorough", "keep going", "always run tests". Độ sâu suy nghĩ chỉnh bằng effort; model tự chạy test.
8. **Nói rõ thế nào là xong** và cho phép sẵn việc an toàn ("chạy test cục bộ không cần hỏi").
9. **Luật không được có ngoại lệ thì đưa vào hook, deny rule hoặc CI.** File chỉ dẫn là hướng dẫn, model được phép phán đoán là nó không áp dụng.
10. **Quy trình nhiều bước đưa vào skill. Luật theo vùng code đưa vào file có phạm vi** (`.claude/rules/*.md` với `paths:`, AGENTS.md lồng trong thư mục con).
11. **Ít skill, đúng việc.** Tối đa 2–3 skill liên quan cho mỗi việc. 92/98 skill SWE công khai không có tác dụng đo được; skill web-dev công khai làm điểm giảm và token tăng 72–394%.
12. **Rà lại sau mỗi lần đổi model:** `/doctor prompt-audit` trong Claude Code; OpenAI khuyên phát lại một phiên có và không có từng dòng đáng ngờ rồi so kết quả.

## Claude Opus 5.5 (Claude Code)

**Nguồn chính:** [Memory](https://code.claude.com/docs/en/memory) · [Best practices](https://code.claude.com/docs/en/best-practices) · [Skills](https://code.claude.com/docs/en/skills) · [Prompting Opus 5.5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5) · [Skill authoring](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) · [The new rules of context engineering for Claude 5](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/) (24/07/2026)

Anthropic không có repo riêng tên "claude-md". Tài liệu chuẩn về cách viết CLAUDE.md là hai trang Memory và Best practices cùng bài blog tháng 7/2026. Trong bài đó Anthropic cho biết đã bỏ hơn 80% system prompt của Claude Code cho model đời 5 mà không mất điểm trên eval coding nội bộ.

**Cơ chế cần biết**
- Thứ tự nạp: managed policy → `~/.claude/CLAUDE.md` → `./CLAUDE.md` hoặc `./.claude/CLAUDE.md` → `./CLAUDE.local.md`. Các file được nối lại, không ghi đè nhau; file gần thư mục làm việc được đọc sau cùng.
- `@path` import: tương đối với file chứa nó, cho phép `~`, đệ quy tối đa 4 tầng, bỏ qua trong code block. Import giúp sắp xếp nhưng không giảm chi phí context.
- Comment HTML dạng khối bị bỏ trước khi nạp, nên dùng được làm ghi chú cho người duy trì.
- `.claude/rules/*.md` có `paths:` chỉ nạp khi Claude đọc hoặc sửa file khớp glob.
- Từ v2.1.277 Claude Code tự đọc AGENTS.md, nhưng **chỉ khi không có CLAUDE.md**. Thêm `CLAUDE.local.md` cũng làm tắt việc này. Vì vậy repo dùng `CLAUDE.md` chứa `@AGENTS.md`, không dùng symlink (trên Windows symlink cần quyền admin hoặc Developer Mode).
- Skill: chỉ đọc `.claude/skills/` và `~/.claude/skills/`, **không đọc `.agents/skills/`**. Thân SKILL.md dưới 500 dòng. Mô tả (`description` + `when_to_use`) bị cắt ở 1.536 ký tự, và cả danh sách skill chỉ được 1% context.

**Riêng Opus 5.5**
- Thinking luôn bật; effort mặc định `medium`, và ở mức này Opus 5.5 bằng hoặc hơn Opus 5 ở `high` trên eval coding. Chỉnh effort hiệu quả hơn viết "suy nghĩ kỹ" trong prompt.
- Bỏ các câu yêu cầu viết lại quá trình suy luận ra câu trả lời.
- Với giao diện: nêu cụ thể phong cách cần tránh; câu chung chung "tránh trông như AI làm" chỉ đổi mặc định này sang mặc định khác.
- Mô tả tool hay skill kiểu "CRITICAL: You MUST use this tool when…" làm model gọi quá đà; viết "Use this tool when…".

## GPT-6.2 Sol (Codex CLI)

**Nguồn chính:** [AGENTS.md trong Codex](https://learn.chatgpt.com/docs/agent-configuration/agents-md) · [Build skills](https://learn.chatgpt.com/docs/build-skills) · [Prompt guidance GPT-6.2](https://developers.openai.com/api/docs/guides/prompt-guidance) · [Prompting GPT-6.2 in Codex](https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra) · [Rethinking skills and prompts for GPT-6 Astra](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra)

GPT-6.2 Sol ra mắt 17/11/2026 cùng Astra (model ID `gpt-6.2-sol`). OpenAI không có hướng dẫn riêng cho Sol; tài liệu chính thức viết cho cả dòng GPT-6.2 và lấy Astra làm ví dụ.

**Cơ chế cần biết**
- Global: `~/.codex/AGENTS.override.md`, nếu không có thì `~/.codex/AGENTS.md`. Đây là lý do repo này đặt bản AGENTS.md global gốc ở `~/.codex/`.
- Dự án: đi từ gốc repo tới thư mục làm việc, mỗi thư mục lấy tối đa một file (`AGENTS.override.md` → `AGENTS.md` → tên dự phòng). File gần hơn được ưu tiên. Cả chuỗi bị cắt ở `project_doc_max_bytes` (mặc định 32 KiB).
- Skill: `.agents/skills/` từ thư mục làm việc lên tới gốc repo, và `~/.agents/skills/`. Danh sách skill được 2% context (8.000 ký tự nếu không biết cỡ context); vượt thì mô tả bị rút gọn rồi skill bị bỏ.

**Riêng GPT-6.2**
- Bắt đầu với reasoning effort `medium`; tăng lên `high` hay `xhigh` khi phải lần theo lỗi qua nhiều hệ thống.
- Hướng dẫn chính thức: thiên về hành động, đưa ra giả định hợp lý và đảo ngược được; chỉ dừng hỏi khi phạm vi đổi đáng kể; tái dùng logic có sẵn trong repo; không viết test mới trừ khi được yêu cầu, repo bắt buộc, hoặc cần chặn một lỗi cụ thể.
- Định nghĩa "xong" trước khi bắt đầu. Cho phép sẵn việc an toàn như chạy lại test bị ảnh hưởng.
- Bỏ các câu "hỏi trước khi…" viết quá mạnh: model có thể hiểu quá nghiêm và dừng việc.
- Mô tả skill càng ngắn càng tốt, miễn nói rõ khi nào dùng. Tránh trigger rộng ("khi làm việc với database"). Tránh công thức từng bước quá chi tiết: với model mới, hướng dẫn quá cụ thể có thể làm kết quả kém đi.

## Gemini 4 Neon (Gemini CLI và Antigravity)

**Nguồn chính:** [Giới thiệu Gemini 4 Neon](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/) (18/11/2026) · [Gemini CLI: GEMINI.md](https://geminicli.com/docs/cli/gemini-md/) · [Gemini CLI: skills](https://geminicli.com/docs/cli/skills/) · [Antigravity rules](https://antigravity.google/docs/rules) · [Antigravity skills](https://antigravity.google/docs/skills) · [Chuyển từ Gemini CLI](https://antigravity.google/docs/cli/gcli-migration) · [Prompt design](https://aistudio.google.com/docs/prompting-strategies)

Tên chính xác là **Gemini 4 Neon**: bậc giữa, đứng sau Carbon và trên Hydrogen, context 1M. Google không có hướng dẫn prompt riêng cho Neon.

**Gemini CLI đang được thay bằng Antigravity CLI (`agy`).** Từ 18/06/2026 Gemini CLI ngừng phục vụ gói Pro/Ultra và gói miễn phí cá nhân; vẫn chạy cho Code Assist Standard/Enterprise và API key trả phí. Repo này hỗ trợ cả hai.

**Gemini CLI**
- Mặc định chỉ đọc GEMINI.md. Thêm `{"context":{"fileName":["AGENTS.md","GEMINI.md"]}}` vào `.gemini/settings.json` để đọc AGENTS.md. Lệnh `init` của repo làm việc này.
- Skill: `.agents/skills/` thắng `.gemini/skills/` trong cùng cấp; user là `~/.agents/skills/`. Trang hướng dẫn ghi tính năng skill còn thử nghiệm ở một số bản, nên kiểm tra phiên bản bạn đang dùng.

**Antigravity**
- Rule: `AGENTS.md` hoặc `GEMINI.md` ở thư mục làm việc và các thư mục cha tới gốc repo; global ở `~/.gemini/AGENTS.md`. Mỗi file tối đa 24.000 byte; tổng rule global và luôn bật tối đa 20.000 token.
- File trong `.agents/rules/` phải có frontmatter `trigger:` (`always_on`, `model_decision`, `glob`, `manual`), nếu không sẽ bị bỏ qua mà không báo.
- Import dùng cú pháp `@[nhãn](đường-dẫn)`; `@file` trần không được nhúng. Vì thế `init --scope user` chép AGENTS.md global sang `~/.gemini/AGENTS.md` thay vì import.
- Skill: `.agents/skills/` trong dự án; `~/.gemini/config/skills/` cho user.

**Riêng Gemini 4**
- Gemini 4 bỏ qua `temperature`, `top_p`, `top_k` tự đặt; Google khuyên xoá chúng khỏi cấu hình.
- Nêu mục tiêu rõ ràng, ngắn gọn; tránh lời lẽ thúc ép hay thuyết phục thừa.
- Với context dài: đưa tài liệu trước, câu hỏi sau cùng.

## Skill viết thế nào cho cả ba

Theo [Agent Skills spec](https://agentskills.io/specification), cùng hướng dẫn của Anthropic và OpenAI:
- `name`: 1–64 ký tự, chữ thường, số và gạch nối, **trùng tên thư mục**. `validate.mjs --remote` kiểm tra điều này cho mọi skill trong manifest.
- `description`: tối đa 1.024 ký tự, ngôi thứ ba, nói skill làm gì và khi nào dùng, đặt trường hợp dùng chính lên đầu.
- Thân dưới 500 dòng (khoảng 5k token); tài liệu tham chiếu chỉ sâu một cấp.
- Mỗi skill làm một việc. Phần cần chạy chính xác thì viết thành script có thông báo lỗi tốt.
- Skill có tác dụng phụ (deploy, release) đặt `disable-model-invocation: true` trong Claude Code để chỉ chạy khi người dùng gọi.
- **Có một điểm chưa ngã ngũ:** `skill-creator` của Anthropic khuyên viết mô tả "hơi thúc ép" vì Claude hay quên gọi skill, trong khi trang prompting cảnh báo model mới gọi quá đà khi gặp lời lẽ mạnh, và OpenAI khuyên mô tả thật ngắn. Chỉ eval trên đúng model bạn dùng mới trả lời được.

## Đường dẫn của từng agent

| Agent | Skill trong dự án | Skill của user | File chỉ dẫn |
|---|---|---|---|
| Claude Code | `.claude/skills/` | `~/.claude/skills/` | `CLAUDE.md` (import `@AGENTS.md`) |
| Codex | `.agents/skills/` | `~/.agents/skills/` | `AGENTS.md`; global `~/.codex/AGENTS.md` |
| Gemini CLI | `.agents/skills/` (thắng `.gemini/skills/`) | `~/.agents/skills/` | `GEMINI.md`, thêm `AGENTS.md` qua `context.fileName` |
| Antigravity | `.agents/skills/` | `~/.gemini/config/skills/` | `AGENTS.md` hoặc `GEMINI.md`; global `~/.gemini/AGENTS.md` |

Vì vậy bộ cài chỉ chép mỗi skill vào hai nơi trong dự án: `.claude/skills/` cho Claude Code và `.agents/skills/` cho ba agent còn lại.
