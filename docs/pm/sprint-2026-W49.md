# Sprint 2026-W49: Ship Team Website MVP

**Type:** `epic`, `sprint`
**Owner:** PM (`open-sdlc-skills/pm/sprint-delivery.md`)
**PRD:** [team-website.md](../product/team-website.md)
**Architecture:** [team-website.md](../architecture/team-website.md)
**GitHub Project:** https://github.com/users/kiethk/projects/3

---

## Goal
Khách truy cập vào website giới thiệu team có thể xem tổng quan team, duyệt danh sách 4 thành viên (`PM`, `BA`, `FE`, `BE`) lấy động từ Go Backend API, lọc theo vai trò và mở hồ sơ chi tiết + kênh liên hệ hoạt động end-to-end.

---

## Phase 1 — make the flow work (this week)
- [ ] **Slice 0** (`Contract-first`, `ci`, `size:S`, `runtime:claude`, `model:sonnet`): OpenAPI/`zod` contract `packages/contracts` + `apps/api` stub + `apps/web` skeleton + Docker + CI (`Blocked by: none`)
- [ ] **Slice 1** (`BE`, `feature-request`, `size:M`, `runtime:claude`, `model:sonnet`): Node 24 TS `apps/api` + `data/members.json` + unit/contract tests (`Blocked by: Slice 0`)
- [ ] **Slice 2** (`FE`, `feature-request`, `size:M`, `needs-verification`, `runtime:claude`, `model:sonnet`): Hero/About section + CTA + lưới 4 thẻ thành viên từ API (`Blocked by: Slice 0`)
- [ ] **Slice 3** (`FE`, `feature-request`, `size:M`, `needs-verification`, `runtime:claude`, `model:sonnet`): Lọc vai trò (`All/PM/BA/FE/BE`) + Hồ sơ chi tiết thành viên & link liên hệ (`Blocked by: Slice 0, Slice 2`)

## Phase 2 — optimize (next phase, only after flow works)
- [ ] **Slice 4** (`FE`, `feature-request`, `size:S`, `needs-verification`, `runtime:claude`, `model:sonnet`): Loading/error states + retry + Responsive Desktop (2/4 cột) & Mobile (1 cột) (`Blocked by: Slice 2, Slice 3`)
- [ ] **Slice 5** (`QA`, `ci`, `size:S`, `runtime:claude`, `model:sonnet`): Playwright happy-path E2E suite + `e2e/E2E-REPORT.md` (`Blocked by: Slice 1, Slice 2, Slice 3`)

## Out of sprint (deferred)
- `[P1]` Form gửi tin nhắn liên hệ trực tiếp trên website — chờ chốt Q1 (MVP dùng link Email/LinkedIn/GitHub).
- `[P1]` Mục "Dự án tiêu biểu của Team" — chờ chốt Q2 (MVP chỉ hiển thị dự án trong từng hồ sơ thành viên).
- `[P2]` Trang quản trị (Admin CMS) cập nhật thông tin thành viên — chờ chốt Q3 (MVP dùng seed data).

## Critical path
`Slice 0 → Slice 2 → Slice 3` (FE flow) chạy song song với `Slice 1` (BE) ngay sau khi `Slice 0` merge.

---

## Timetable (forecast as of 2026-11-30 — **uncalibrated**, first sprint)
Sprint start `2026-11-30` · target ship `2026-12-04` · confidence `P50 2026-12-03 / P80 2026-12-04`

| Slice | Feature | Size | Starts | Ships (P50 / P80) | Waiting on | Actual | Δ |
|-------|---------|------|--------|-------------------|------------|--------|---|
| Slice 0 | Proto contract + Docker skeleton | S | 2026-11-30 | 11-30 / 12-01 | — | | |
| Slice 1 | Go Backend API + seed data | M | after Slice 0 | 12-01 / 12-02 | Slice 0 | | |
| Slice 2 | Hero + 4 Member Cards (FE) | M | after Slice 0 | 12-01 / 12-02 | Slice 0 | | |
| Slice 3 | Role Filter + Member Detail (FE) | M | after Slice 2 | 12-02 / 12-03 | Slice 0, Slice 2 | | |
| Slice 4 | Loading/Error + Responsive (Phase 2) | S | after Slice 3 | 12-03 / 12-04 | Slice 2, Slice 3 | | |
| Slice 5 | Playwright Happy-path E2E (Phase 2) | S | after Slice 1, 3 | 12-03 / 12-04 | Slice 1, 2, 3 | | |

Critical path: `Slice 0 → Slice 2 → Slice 3 → deploy → verify`. Buffer: `1d` (batched deploy + QA verification).

---

## Verification
**Release verification:** `Release verification: next release (opened 2026-11-30)` (`epic` + `release`).
Các item `needs-verification` (`Slice 2`, `Slice 3`, `Slice 4`) không chặn merge PR; toàn bộ được kiểm tra 1 lần theo batch trên môi trường dev sau khi tag/deploy.

| Source | Sprint | Verify | Expected | Env / version | Status | Verified on |
|--------|--------|--------|----------|---------------|--------|-------------|
| Slice 2 | Sprint 2026-W49 | Mở `/` trên dev, kiểm tra Hero + CTA + 4 thẻ thành viên | Tên team, slogan, nút CTA cuộn đúng; đủ 4 thẻ `PM/BA/FE/BE` từ API | dev · needs merge | ⏳ awaiting deploy | |
| Slice 3 | Sprint 2026-W49 | Chọn filter `BE`, rồi nhấn **Xem chi tiết** | Chỉ còn thẻ BE; modal/trang chi tiết hiện kinh nghiệm, dự án, Email/LinkedIn/GitHub | dev · needs merge | ⏳ awaiting deploy | |
| Slice 4 | Sprint 2026-W49 | Tắt `api` hoặc giả lập 500; kiểm tra `1440×900` và `390×844` | Hiện thông báo lỗi + nút retry sạch sẽ; Desktop 2/4 cột, Mobile 1 cột không tràn ngang | dev · needs merge | ⏳ awaiting deploy | |

---

## Open questions — answered before unattended cycle

| Item | Question | Default if unanswered | Decides | Status |
|------|----------|-----------------------|---------|--------|
| Slice 3 / Q4 | Nhấn **Xem chi tiết** mở **Modal** hay **Route `/members/[id]`**? | Route `/members/[id]` (dễ share link trực tiếp cho nhà tuyển dụng) | product / FE | ✅ decided (Route `/members/[id]`, kiethk 2026-11-30) |
| Slice 1 / Q5 | Ảnh đại diện thành viên lưu local (`public/avatars/`) hay URL ngoài? | Local static assets (`public/avatars/*.svg`) trong repo để không phụ thuộc CDN ngoài | architect / FE | ✅ decided (Local `data/members.json` + `public/avatars/*.svg`, kiethk 2026-11-30) |
| P1 / Q1 | Sau MVP có cần form gửi tin nhắn liên hệ trực tiếp không? | Không ở MVP — giữ link `mailto:`, LinkedIn, GitHub (P1) | product | ✅ decided (giữ ở P1, kiethk 2026-11-30) |
| P1 / Q2 | Có cần mục Dự án tiêu biểu của Team ở trang chủ không? | Không ở MVP — chỉ hiện trong hồ sơ từng thành viên (P1) | product | ✅ decided (giữ ở P1, kiethk 2026-11-30) |
| P2 / Q3 | Có cần trang Admin CMS sửa hồ sơ thành viên không? | Không ở MVP — sửa qua `data/members.json` (P2) | product | ✅ decided (giữ ở P2, kiethk 2026-11-30) |

Status legend: `❓ open · ✅ decided · ⏭ default accepted · 🕒 escalated`

---

## Cadence
- Progress updates: cập nhật hằng tuần (hoặc khi trạng thái đổi) bằng `/pm-sprint-delivery update`.
- Standup & impediments: theo dõi bằng `/scrum-master`.
- Definition of done: Flow `Hero → 4 Members → Filter → Member Detail` chạy end-to-end với dữ liệu từ Go API, có `e2e/E2E-REPORT.md` kèm screenshots, và mọi dòng `needs-verification` có mặt trên ticket `Release verification`.

## Status
🟢 ready — toàn bộ câu hỏi mở (`Q1`–`Q5`) đã được chốt với Stakeholder `kiethk` (2026-11-30); sẵn sàng triển khai từ `Slice 0`.
