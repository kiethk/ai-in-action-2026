# SRS / PRD: Website giới thiệu Team (PM, BA, FE, BE)

**Date:** 2026-11-30
**Status:** accepted
**Owner:** kiethk (Stakeholder)
**Source:** [user-story-team-website.md](../../user-story-team-website.md)
**Seed Data:** [team-members-seed.json](team-members-seed.json)
**Architecture:** [team-website.md](../architecture/team-website.md)
**Sprint Plan:** [sprint-2026-W49.md](../pm/sprint-2026-W49.md)
**Target Repo:** https://github.com/kiethk/ai-in-action-2026
**Target GitHub Project:** https://github.com/users/kiethk/projects/3

---

## 1. Problem

Đối tác, khách hàng tiềm năng và nhà tuyển dụng chưa có một điểm truy cập tập trung, chuyên nghiệp để xem nhanh tổng quan năng lực của team (4 vai trò: PM, BA, FE, BE) và hồ sơ chi tiết từng thành viên kèm kênh liên hệ hợp tác. Việc gửi CV/hồ sơ rời rạc hoặc hardcode thông tin tĩnh gây khó cập nhật khi hồ sơ thành viên thay đổi.

*Evidence:* Chưa có dữ liệu đo lường hiện tại (được ghi nhận từ yêu cầu Stakeholder trong `user-story-team-website.md`).

---

## 2. Target User

- **Khách truy cập bên ngoài:** Đối tác, khách hàng tiềm năng, nhà tuyển dụng.
- **Job-to-be-done:** Nắm bắt nhanh định hướng, năng lực tổng thể của team, xem chi tiết chuyên môn/dự án của từng thành viên (`PM`, `BA`, `FE`, `BE`), lọc theo vai trò và liên hệ hợp tác nhanh chóng trên cả Desktop và Mobile.

---

## 3. Success Metrics

| Metric | Baseline | Target |
|--------|----------|--------|
| Tỷ lệ khách truy cập xem chi tiết ít nhất 1 thành viên | unknown — instrument first | ≥ 40% phiên truy cập |
| Tỷ lệ nhấp vào CTA hoặc kênh liên hệ (Email / LinkedIn / GitHub) | unknown — instrument first | ≥ 10% phiên truy cập |
| Thời gian tải trang đầu (LCP trên Mobile/Desktop) | unknown — instrument first | < 2.5s |

---

## 4. MVP Scope — The Core Journey

**Core User Journey:**
Khách truy cập vào trang chủ → đọc tổng quan team & nhấn CTA → duyệt danh sách 4 thành viên (`PM`, `BA`, `FE`, `BE`) → lọc theo vai trò hoặc nhấn **Xem chi tiết** một thành viên → xem kinh nghiệm, dự án tiêu biểu và nhấp link liên hệ (Email / LinkedIn / GitHub).

### P0 User Stories (MVP)

#### Story 1 (US-01): Backend API & Data Model cho thông tin Team và Thành viên
- **Labels:** `feature-request`, `product`, `size:M`
- **Story:** As a Frontend Developer / Maintainer, I want a stable Backend API serving team overview and member profiles (PM, BA, FE, BE) so that member data is dynamic and easy to update without hardcoding in the UI.
- **Acceptance criteria:**
  - [ ] API `GET /api/members` trả về danh sách đầy đủ 4 thành viên (`PM`, `BA`, `FE`, `BE`) với các trường tối thiểu: `id`, `name`, `role`, `avatarUrl`, `shortBio`, `skills[]`.
  - [ ] API `GET /api/members?role=<PM|BA|FE|BE>` hỗ trợ lọc theo vai trò (hoặc trả về dữ liệu chuẩn để FE lọc).
  - [ ] API `GET /api/members/:id` trả về hồ sơ chi tiết: kinh nghiệm (`experience`), dự án tiêu biểu (`featuredProjects[]`), và link liên hệ (`email`, `linkedin`, `github`).
  - [ ] Có seed data mặc định cho 4 thành viên (`PM`, `BA`, `FE`, `BE`) và trả về HTTP status/JSON lỗi rõ ràng khi không tìm thấy thành viên (`404`).

#### Story 2 (US-02): Trang tổng quan Team (Hero / About Section) & CTA
- **Labels:** `feature-request`, `product`, `size:S`
- **Story:** As a visitor (partner/client/recruiter), I want to see the team's name, slogan, short overview, and a clear Call-to-Action on landing so that I immediately understand who the team is and navigate to the members or contact area.
- **Acceptance criteria:**
  - [ ] Hiển thị tên team, slogan và mô tả ngắn gọn về định hướng làm việc của nhóm.
  - [ ] Có nút CTA hoạt động, cuộn/điều hướng mượt xuống khu vực danh sách thành viên hoặc khu vực liên hệ.

#### Story 3 (US-03): Danh sách 4 thành viên & Lọc theo vai trò (Team Members + Role Filter)
- **Labels:** `feature-request`, `product`, `size:M`
- **Story:** As a visitor, I want to view the 4 team member cards (`PM`, `BA`, `FE`, `BE`) fetched from the Backend API and filter them by role so that I can quickly find the person/role I want to evaluate.
- **Acceptance criteria:**
  - [ ] Fetch dữ liệu từ Backend API và hiển thị đủ 4 thẻ thành viên tương ứng với 4 vai trò `PM`, `BA`, `FE`, `BE`.
  - [ ] Mỗi thẻ hiển thị tối thiểu: ảnh đại diện, họ tên, vai trò (Role), giới thiệu ngắn (Bio), danh sách kỹ năng nổi bật (Tags).
  - [ ] Thanh lọc vai trò gồm `All`, `PM`, `BA`, `FE`, `BE`; chọn vai trò nào thì chỉ hiển thị thành viên thuộc vai trò đó (`All` hiển thị đủ 4).
  - [ ] Hiển thị trạng thái loading khi API đang tải và thông báo lỗi thân thiện (kèm nút thử lại) khi API lỗi, không bị vỡ layout.

#### Story 4 (US-04): Hồ sơ chi tiết thành viên & Kênh liên hệ
- **Labels:** `feature-request`, `product`, `size:M`
- **Story:** As a visitor, I want to click on a team member (or "Xem chi tiết") to view their full experience, featured projects, and contact links so that I can assess their capability and reach out.
- **Acceptance criteria:**
  - [ ] Nhấn vào thẻ thành viên hoặc nút **Xem chi tiết** mở trang chi tiết hoặc modal hiển thị đầy đủ: kinh nghiệm, dự án tiêu biểu, và link liên hệ (LinkedIn / GitHub / Email).
  - [ ] Dữ liệu chi tiết được lấy động từ Backend API; có trạng thái loading/error rõ ràng nếu gọi API thất bại.
  - [ ] Các link liên hệ (Email `mailto:`, LinkedIn, GitHub) mở đúng đích và hoạt động hợp lệ.

#### Story 5 (US-05): Thiết kế Responsive trên Desktop & Mobile
- **Labels:** `feature-request`, `product`, `size:S`
- **Story:** As a visitor on any device, I want the website layout to adapt cleanly between Desktop and Mobile so that I can read and interact comfortably without horizontal overflow.
- **Acceptance criteria:**
  - [ ] Trên Desktop, danh sách thành viên hiển thị dạng lưới 2 hoặc 4 cột cân đối.
  - [ ] Trên Mobile, danh sách thành viên xếp 1 cột, nút lọc và nút **Xem chi tiết** dễ chạm/thao tác, không tràn ngang.

---

## 5. Later Phases (P1 / P2)

- **P1 — Form gửi tin nhắn liên hệ trực tiếp:** Cho phép khách gửi tin nhắn trực tiếp trên web thay vì chỉ click Email/LinkedIn (chờ BA/PM chốt từ Q1).
- **P1 — Mục "Dự án tiêu biểu của Team":** Showcase các dự án chung của cả team ở trang chủ (chờ Q2).
- **P2 — Trang quản trị (Admin CMS):** Giao diện cho phép tự sửa thông tin thành viên qua web thay vì cập nhật database/seed data (chờ Q3).

---

## 6. Out of Scope (MVP)

- **Admin Dashboard / Authentication:** Không xây dựng trang đăng nhập và quản trị nội dung ở MVP để tập trung hoàn thành luồng hiển thị từ API trước; dữ liệu cập nhật qua seed/database.
- **Multi-language (i18n) / Blog:** Chỉ hỗ trợ 1 ngôn ngữ chính ở MVP; không làm hệ thống bài viết.

---

## 7. Decided

- **Q1 (Contact flow — 2026-11-30, kiethk):** MVP chỉ dùng link `mailto:`, LinkedIn, GitHub (Hero CTA cuộn xuống danh sách thành viên + khu vực liên hệ ở cuối trang); form gửi tin nhắn trực tiếp giữ ở **P1**.
- **Q2 (Team portfolio — 2026-11-30, kiethk):** MVP chỉ hiển thị dự án tiêu biểu trong hồ sơ từng thành viên; mục Dự án tiêu biểu của Team giữ ở **P1**.
- **Q3 (Content management — 2026-11-30, kiethk):** MVP cập nhật qua seed file `data/members.json`; Admin CMS giữ ở **P2**.
- **Q4 (Member detail UX — 2026-11-30, kiethk):** Nhấn **Xem chi tiết** mở route riêng `/members/[id]` (chia sẻ trực tiếp URL hồ sơ).
- **Q5 (Avatar & Seed data — 2026-11-30, kiethk):** Lưu dữ liệu ở `docs/product/team-members-seed.json` -> `data/members.json` + ảnh đại diện local `public/avatars/*.svg`; giao diện Tiếng Việt với 3 thành viên thật (`PM`, `FE`, `BE`) và 1 thành viên `BA` mẫu tổng hợp (synthetic).
- **Tech Stack (2026-11-30):** Dùng stack TypeScript đồng bộ trong `open-sdlc-skills/architect/design.md` (Docker + OpenAPI/`zod` contracts `packages/contracts` + Node 24 TS `apps/api` + Next.js/React/TS/Tailwind `apps/web`), phù hợp môi trường hiện có (`node v24.13.1`, chưa cài `go`/`buf`).

---

## 8. Open Questions & Assumptions

*(Không còn câu hỏi mở chặn MVP. Các câu hỏi `Q1`–`Q5` đã được Stakeholder `kiethk` chốt ngày 2026-11-30.)*
