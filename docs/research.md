# Tổng hợp nghiên cứu: skill nào còn đáng dùng với model đời mới

Tài liệu này gom kết quả từ một loạt audit làm ngày 30/11/2026 trên một máy Windows đang dùng AgentKit 3.2.0 (105 skill) cùng Claude Code và Codex, và phần nghiên cứu best practice ngày 01/12/2026. Kết luận áp dụng cho Claude Opus 5.5, GPT-6.2 Sol và Gemini Neon. Best practice cho từng model nằm ở [best-practices.md](best-practices.md).

## 1. Kết luận

1. **Không cần một bộ kit lớn.** Harness mặc định cộng một AGENTS.md ngắn, viết riêng cho từng dự án, là đủ cho phần lớn việc code.
2. **Skill có ích khi nó mang thứ model không tự có**: dữ liệu (bảng màu, font, quy tắc UX), công cụ (CLI, script render), kiến thức vendor thay đổi nhanh (React/Next.js, Postgres, Cloudflare). Skill chỉ dạy quy trình chung (plan → code → test → review) mất dần tác dụng khi model mạnh lên.
3. **Rủi ro nằm nhiều ở hook và runtime hơn ở SKILL.md.** Hook chạy ngầm mỗi phiên có thể xoá dữ liệu, gọi mạng, chạy trùng và chèn hàng nghìn token vào mỗi lượt.
4. **Nhiều lượt cài không đồng nghĩa với tốt hơn.** Chọn vài skill chặn đúng lỗi bạn hay gặp, có license rõ, ghim commit, kiểm tra được.

## 2. Bằng chứng bên ngoài

| Nguồn | Kết quả | Giới hạn |
|---|---|---|
| [SkillsBench 1.1](https://www.skillsbench.ai/blogs/skillsbench-1-1) ([arXiv 2602.12670](https://arxiv.org/html/2602.12670v3)) | Skill tuyển chọn cho việc chuyên biệt nâng tỷ lệ giải từ 33,9% lên 50,5%. Mức tăng giảm dần qua các đời model (Opus 4.5 +23, Opus 4.6 +14). Skill do model tự sinh gần như không giúp. Quá 2–3 skill cho một việc thì lợi ích giảm | Chưa đo trên Opus 5.5 |
| [SWE-Skills-Bench v2](https://arxiv.org/html/2603.15401) | 98 skill SWE công khai: pass ratio 76,59% → 76,93%; 92 skill không có hiệu quả có ý nghĩa thống kê | Model thử nhỏ hơn (GPT-5.4-mini, Kimi-K2.6, Haiku 4.5) |
| [WebDev-Skills-Bench](https://arxiv.org/html/2608.23067) | Chèn 31 skill công khai: Pass@2 giảm 1,3–4,2 điểm, token tăng 72–394% | Không đo chất lượng thị giác |
| [Evaluating AGENTS.md](https://arxiv.org/html/2602.11988) | File context không cải thiện tỷ lệ thành công có ý nghĩa; file do LLM tự sinh làm chi phí tăng khoảng 20–23% | File luôn nạp khác với skill nạp khi cần |
| [Vercel: AGENTS.md outperforms skills](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals) | Eval Next.js 16: không docs 53%, có skill nhưng không ép gọi 53%, ép gọi skill 79%, AGENTS.md có index tài liệu đúng phiên bản 100%. 56% trường hợp model không tự gọi skill | Eval do vendor tự làm, một framework |
| [gstack H2H, bản đính chính 20/11/2026](https://github.com/garrytan/gstack-evals/blob/main/wiki/board/2026-11-20-geva-565-skill-pack-h2h-correction/README.md) | Trên Opus 5.5: gstack 58/100, không dùng pack 61/99. Không có lợi ích rõ khi sửa bug thông thường | Eval của chính nhóm gstack |
| [gbrain SkillOpt](https://github.com/garrytan/gbrain-evals/blob/main/docs/benchmarks/2026-11-03-skillopt-retired.md) | Opus 5.5 không skill đã đạt 36/36 | Tác vụ nhỏ, tổng hợp |

Bài học rút ra: **kiến thức đúng repo và đúng phiên bản** có giá trị cao nhất, và đặt nó ở nơi model chắc chắn đọc (AGENTS.md trỏ tới docs) thường hiệu quả hơn hy vọng model tự gọi skill.

## 3. Audit AgentKit 3.2.0: ưu và nhược

### Ưu điểm
- Khoảng 20–25 skill có công cụ hoặc dữ liệu thật: điều khiển Chrome với profile thật, xử lý media bằng FFmpeg/ImageMagick, vẽ sơ đồ có render, kho dữ liệu UI/UX, tài liệu SePay/VietQR.
- Chạy trên nhiều runtime (Claude Code, Codex, Cursor, OpenCode).
- Có vài hook bảo vệ hữu ích (chặn đọc `.env`, chặn lộ secret ở output, chặn lệnh trả quá nhiều output).
- Bản 3.2 đã gọn hơn bản trước: mô tả skill giảm từ 38 KB xuống 24 KB, `ship` không còn `git add -A`.

### Nhược điểm
- **Storage GC đã xoá 386 phiên Codex và 136 file history của Claude** khi tự chạy lúc mở phiên. Xoá bằng `unlinkSync`, không vào Thùng rác.
- Cài cả global lẫn project khiến khoảng 28 hook chạy hai lần mỗi lượt.
- Script nguy hiểm: worktree xoá bằng `--force` không kiểm tra thay đổi chưa commit; webhook SePay mặc định `authType = 'none'`; script CTI tự `pip install --break-system-packages`; `show-off` mặc định đăng bài lên mạng; trình đóng gói skill cho lọt `.env.local`.
- Chi phí cố định khoảng 12–15k token mỗi phiên.
- Khoảng 75 skill dạy quy trình hoặc kiến thức chung, trùng với năng lực model hoặc với lệnh có sẵn (`/code-review`, `/ship`, `/loop`, worktree, subagent).
- **License:** các skill `ak-*` ghi "Proprietary" hoặc "All Rights Reserved". Bộ Office của AK đóng gói lại từ Anthropic nhưng vẫn mang license độc quyền, trong khi bản gốc đã sang Apache-2.0. Vì vậy repo này **không chứa và không cài bất kỳ skill `ak-*` nào**.

### Dữ liệu dùng thật (457 phiên, 31/10–30/11/2026)
- Skill `ak-*` xuất hiện trong 11 phiên (2,4%), khoảng 35 lượt gọi.
- Bộ skill tự viết cho domain riêng (`film-*`) được gọi khoảng 550 lần. Đây đúng là loại skill SkillsBench chỉ ra là có ích.

## 4. Các bộ kit khác

| Bộ kit | Đặc điểm | Đánh giá |
|---|---|---|
| [anthropics/skills](https://github.com/anthropics/skills) | Office, frontend-design, skill-creator, mcp-builder. Apache-2.0 | Không cài (Apache-2.0); README chỉ cách tự cài từ Anthropic |
| [mattpocock/skills](https://github.com/mattpocock/skills) | Skill ngắn (khoảng 70 dòng), MIT. `grill-me` khoảng 1,6M lượt cài, `diagnosing-bugs` khoảng 990k | Nguồn chính của profile `core` |
| [obra/superpowers](https://github.com/obra/superpowers) | Khoảng 14 skill và 1 hook, brainstorm → plan → TDD → review. MIT | Dùng nguyên plugin nếu thích kỷ luật TDD; không trộn với repo này để tránh hai quy trình chồng nhau |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Checklist kỹ thuật có eval runner. MIT | Lấy 2 skill tự đứng được: security, performance |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), [supabase/agent-skills](https://github.com/supabase/agent-skills) | Kiến thức vendor. MIT | Có giá trị vì là kiến thức riêng, không phải vì làm model "thông minh hơn" |
| gstack, Compound Engineering, OpenSpec, GSD, BMAD | Lớp quy trình | Chưa có bằng chứng giúp model đời mới. OpenSpec đáng thử nếu cần quản lý spec |
| ECC | Khoảng 41k token luôn bật | Tránh |

## 5. Tiêu chí chọn skill cho repo này

1. Chỉ license MIT. Loại Apache-2.0 (liệt kê để tự cài), proprietary, không license và share-alike (ví dụ CC-BY-SA của Trail of Bits, license riêng của Remotion).
2. Mang dữ liệu, công cụ hoặc kiến thức vendor; hoặc chặn một lỗi model hay mắc (sửa trước khi tìm nguyên nhân, test vô nghĩa, plan mơ hồ).
3. Repo công khai, có người duy trì, ghim theo commit SHA, cập nhật qua PR có CI.
4. Tự đứng được hoặc khai báo phụ thuộc (`tdd` cần `codebase-design`).
5. Không hook, không telemetry, không cài gì ngầm.
