# Quy trình làm việc: research → plan → code → fix → test

Trang này thay cho chuỗi `ak:research → ak:plan → ak:cook → ak:fix → ak:test` của AgentKit. Thứ tự các bước giữ nguyên. Khác ở chỗ phần lớn các bước giờ do model và tính năng có sẵn của harness đảm nhận, còn skill chỉ chen vào ở những chỗ model hay làm sai hoặc thiếu dữ liệu.

## Bảng thay thế

| Bước | Claude Code | Codex, Gemini CLI, Antigravity | Skill (cài bằng repo này) |
|---|---|---|---|
| Research | Giao việc trực tiếp; nghiên cứu nhiều nguồn thì dùng subagent | Giao việc trực tiếp | `research`: agent nền đọc nguồn gốc, ghi file Markdown có trích dẫn vào repo |
| Plan | Plan mode (`Shift+Tab`) | Yêu cầu "lên plan trước, chưa sửa code", hoặc plan mode nếu bản bạn dùng có | `grilling`: hỏi vặn tới khi plan không còn chỗ hở |
| Code | Duyệt plan rồi để model làm. Việc lớn: subagent, worktree | Như bên trái | `codebase-design` khi phải quyết định ranh giới module |
| Fix | Gõ "diagnose" hoặc mô tả lỗi | Như bên trái | `diagnosing-bugs`: tái hiện, khoanh vùng, chứng minh nguyên nhân rồi mới sửa |
| Test | Tự chạy test có sẵn; `/run` để thử trên app thật | Tự chạy test có sẵn | `tdd`: vòng red→green tại các seam đã thống nhất |
| Review, ship | `/code-review`, `/simplify`, `/ship` | Lệnh review có sẵn của từng CLI | `security-and-hardening`, `performance-optimization` khi cần checklist |
| Chuyển phiên | `/compact` | Lệnh nén hội thoại của từng CLI | `handoff`: viết tài liệu bàn giao để agent khác làm tiếp |

Agent tự chọn skill theo mô tả. Muốn gọi đích danh: Claude Code gõ `/tên-skill`, Codex gõ `$tên-skill`. Gemini CLI xem và bật/tắt skill bằng `/skills`.

## Chọn mức quy trình theo cỡ việc

- **Sửa nhỏ** (đổi chữ, một hàm, một lỗi rõ nguyên nhân): giao thẳng. Không plan, không skill.
- **Việc vừa** (một tính năng, vài file): plan mode → đọc plan → cho làm. Model tự chạy test liên quan.
- **Việc lớn hoặc mơ hồ**: plan mode → `grilling` → lưu plan vào `plans/<YYMMDD-HHmm>-<slug>/plan.md` → chia việc cho subagent hoặc worktree → `/code-review`.
- **Bug khó** (không tái hiện được, chập chờn, chậm): `diagnosing-bugs`. Chỉ sửa khi đã có bằng chứng nguyên nhân.
- **Logic quan trọng cần test chắc**: `tdd`, thống nhất seam với người duyệt trước khi viết test.

## Vì sao không giữ cả chuỗi skill quy trình

- Eval công khai của gstack trên Opus 5.5 (bản đính chính 20/11/2026) không thấy bộ skill quy trình giúp sửa bug thông thường tốt hơn rõ rệt.
- SWE-Skills-Bench: 92/98 skill SWE công khai không cho hiệu quả có ý nghĩa thống kê. WebDev-Skills-Bench: chèn skill công khai làm điểm giảm 1,3–4,2 và tốn thêm 72–394% token.
- Dữ liệu dùng thật của người viết repo này: skill quy trình AgentKit chỉ xuất hiện trong 11/457 phiên (2,4%).
- Những thứ còn giá trị là dữ liệu, công cụ và kiến thức model không tự có. Vì vậy repo giữ `ui-ux-pro-max` (kho dữ liệu), các skill của vendor (Vercel, Supabase) và vài skill nhỏ chặn đúng lỗi hay gặp (`diagnosing-bugs`, `tdd`, `grilling`).

Chi tiết nguồn ở [research.md](research.md).

## Lưu plan và nghiên cứu thành file

Plan mode mặc định không ghi plan ra đĩa. Nếu muốn phiên sau đọc lại được, thêm vào AGENTS.md của dự án hai dòng sau (template trong repo đã có sẵn, ở dạng comment):

```markdown
- Plans for multi-step work go in `plans/<YYMMDD-HHmm>-<slug>/plan.md`; update the checklist as steps finish.
- Research notes and reports go in `plans/reports/`, one file per question, with sources.
```
