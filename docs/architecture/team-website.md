# Design: Website giới thiệu Team (PM, BA, FE, BE)

**Date:** 2026-11-30
**Status:** accepted
**Source PRD:** [team-website.md](../product/team-website.md)
**Target Repo:** https://github.com/kiethk/ai-in-action-2026
**Stack:** Docker + OpenAPI 3.1 / `zod` contracts; TypeScript 5.x (Node.js 24 LTS ESM) `apps/api` + Next.js 15 (React 19) + Tailwind CSS `apps/web`

---

## Problem

Website cần giới thiệu tổng quan team (4 thành viên cố định giai đoạn MVP: `PM`, `BA`, `FE`, `BE`) với hồ sơ chi tiết lấy động từ Backend API, lọc theo vai trò, hiển thị trạng thái loading/error an toàn và tương thích Desktop/Mobile. Dữ liệu không được hardcode trên giao diện và ranh giới FE–BE phải được định kiểu chặt chẽ để tránh lệch schema.

---

## Design

```mermaid
flowchart LR
  Browser["Browser (Desktop / Mobile)"] --> Web["apps/web (Next.js + Tailwind)"]
  Web -->|"Typed @team/contracts client + zod parse (REST/JSON)"| API["apps/api (Node 24 TS + zod)"]
  API --> Store["data/members.json (validated seed)"]
```

1. **`packages/contracts`**: Nguồn chân lý duy nhất (single source of truth) định nghĩa `RoleSchema` (`PM`, `BA`, `FE`, `BE`), `TeamOverviewSchema`, `MemberSummarySchema`, `MemberDetailSchema`, OpenAPI JSON spec (`openapi.json`), và typed HTTP client (`TeamApiClient`) parse mọi response qua `zod`.
2. **`apps/api` (Node.js 24 LTS ESM + TypeScript)**: Phục vụ RESTful JSON (`/healthz`, `/v1/team`, `/v1/members`, `/v1/members?role=`, `/v1/members/:id`), đọc và validate `data/members.json` khi khởi động, trả về lỗi JSON chuẩn (`400`, `404`, `500`), không dùng `any`.
3. **`apps/web` (Next.js + React + TypeScript + Tailwind)**: Render Hero/About section + CTA, thanh lọc vai trò (`All`, `PM`, `BA`, `FE`, `BE`), lưới 4 thẻ thành viên (2/4 cột Desktop, 1 cột Mobile), trang chi tiết `/members/[id]`, avatar SVG local (`public/avatars/*.svg`), và trạng thái loading skeleton / error banner kèm nút Retry.

### Deployment shape
- `docker-compose.yml` chạy local với 2 container (`api` cổng `8080`, `web` cổng `3000`) kèm healthcheck `/healthz`.
- Mỗi app có `Dockerfile` multi-stage riêng; cấu hình qua env vars (`PORT`, `SEED_DATA_PATH`, `NEXT_PUBLIC_API_BASE_URL`), không hardcode URL hay secrets trong image.

---

## Language choices

| Component | Language | Why this one | Type gate in CI |
|-----------|----------|--------------|-----------------|
| `packages/contracts` | TypeScript | Chia sẻ trực tiếp `zod` schema và typed client giữa FE và BE, không trùng lặp model | `tsc --noEmit` (`strict: true`, `noUncheckedIndexedAccess: true`) |
| `apps/api` | TypeScript (Node 24 LTS ESM) | Sanctioned language cho IO-bound API/BFF chia sẻ schema với frontend; chạy trực tiếp trên toolchain Node hiện có | `tsc --noEmit` (`strict: true`, `noUncheckedIndexedAccess: true`) |
| `apps/web` | TypeScript | Ngôn ngữ bắt buộc cho Next.js/React trong browser, dùng trực tiếp `@team/contracts` | `tsc --noEmit` (`strict: true`, `noUncheckedIndexedAccess: true`) |

---

## Contracts

| Schema | Format | Source of truth | Generated / shared artifacts |
|--------|--------|-----------------|------------------------------|
| `TeamService` API | `zod` + OpenAPI 3.1 JSON | `packages/contracts/src/schemas.ts` | `packages/contracts/openapi/team.openapi.json` + typed `TeamApiClient` |
| `data/members.json` | `TeamSeedSchema` (`zod`) | `docs/product/team-members-seed.json` -> `data/members.json` | Startup validation trong `apps/api` + test fixture cho FE/E2E |

**Boundary rules:**
- Mọi request/response tại boundary đều được parse bằng `zod` (`safeParse` / `parse`), **cấm** dùng `as SomeType` hay `any` trên JSON network payload.
- Mọi thay đổi API schema bắt buộc sửa `packages/contracts/src/schemas.ts` và cập nhật `openapi/team.openapi.json` (được kiểm tra bởi contract test trong CI).

---

## Test strategy

### `packages/contracts` & `apps/api`
- **Unit tests (Vitest):** `members-store.test.ts` (validate seed 4 role `PM/BA/FE/BE`, lọc theo role, lỗi 404 khi không có ID, từ chối seed sai schema).
- **Contract tests (Vitest + HTTP server):** Gửi request HTTP thật tới router `apps/api` (`GET /healthz`, `GET /v1/team`, `GET /v1/members`, `GET /v1/members?role=FE`, `GET /v1/members/:id`, `404` unknown ID) và xác nhận payload qua `TeamApiClient` + `zod` schema.
- **Type gate:** `tsc --noEmit` (`strict: true`, `noUncheckedIndexedAccess: true`).

### `apps/web` (Next.js / TypeScript)
- **Unit / Component tests (Vitest + React Testing Library):**
  - `HeroSection.test.tsx`: hiển thị tên team, slogan, mô tả, nút CTA cuộn/điều hướng đúng target.
  - `TeamDirectory.test.tsx`: render đủ 4 thẻ (`PM`, `BA`, `FE`, `BE`) với avatar, tên, role, bio, skill tags; kiểm tra filter `All/PM/BA/FE/BE`; kiểm tra loading skeleton và error banner + nút Retry khi API lỗi.
  - `MemberDetailView.test.tsx`: hiển thị đủ kinh nghiệm, dự án tiêu biểu, link `mailto:`, LinkedIn, GitHub và fallback khi không tìm thấy thành viên.
- **Type gate:** `tsc --noEmit` (`strict: true`, `noUncheckedIndexedAccess: true`) + `npm run build`.

### End-to-End (`/qa-e2e-test`)
- **Happy-path Playwright E2E** chạy trên `apps/api` + `apps/web` thật (không mock):
  1. Truy cập `/` -> xác nhận Hero + CTA -> nhấn CTA xuống danh sách 4 thành viên.
  2. Lọc lần lượt `PM` -> `BA` -> `FE` -> `BE` -> `All`.
  3. Nhấn **Xem chi tiết** trên 1 thành viên -> mở `/members/[id]` -> xác nhận kinh nghiệm, dự án, link liên hệ.
  4. Kiểm tra viewport Desktop (`1440×900`) và Mobile (`390×844`) không tràn ngang + chụp screenshot từng bước vào `e2e/E2E-REPORT.md`.

---

## Delivery slices

1. **Slice 0 (`#3` Contract-first, Size `S`):** Workspace `package.json`, `packages/contracts` (`zod` + OpenAPI JSON + `TeamApiClient` + unit/contract tests), `apps/api` stub + `apps/web` Next.js/Tailwind skeleton, `docker-compose.yml`, `.github/workflows/ci.yml`.
2. **Slice 1 (`#4` BE, Size `M`, `Blocked by: #3`):** `apps/api` đọc `data/members.json` (copy từ `docs/product/team-members-seed.json`), triển khai `/healthz`, `/v1/team`, `/v1/members`, `/v1/members/:id`, unit & HTTP contract tests.
3. **Slice 2 (`#5` FE Flow, Size `M`, `Blocked by: #3`):** Hero/About section + CTA, footer contact, lưới 4 thẻ thành viên (`PM/BA/FE/BE`) dùng `TeamApiClient` + `zod`, avatar local `public/avatars/*.svg` + RTL tests.
4. **Slice 3 (`#6` FE Flow, Size `M`, `Blocked by: #3, #5`):** Thanh lọc vai trò (`All/PM/BA/FE/BE`) + Route `/members/[id]` hiển thị đầy đủ kinh nghiệm, dự án tiêu biểu, link liên hệ (`mailto:`, LinkedIn, GitHub) + RTL tests.
5. **Slice 4 (`#7` FE Polish — Phase 2, Size `S`, `Blocked by: #5, #6`):** Loading skeletons, error state thân thiện kèm nút Retry, Responsive Desktop (2/4 cột) & Mobile (1 cột) + RTL tests.
6. **Slice 5 (`#8` QA E2E — Phase 2, Size `S`, `Blocked by: #4, #5, #6`):** Bộ Playwright happy-path E2E chạy trên `apps/api` + `apps/web` thật + báo cáo `e2e/E2E-REPORT.md` kèm screenshots.

---

## Deviations from the default stack

- **TypeScript (`Node.js 24 LTS ESM`) cho `apps/api` + `OpenAPI/zod` thay cho Go + Protobuf/grpc-gateway:**
  - *Lý do:* Môi trường phát triển hiện tại chưa cài `go`, `protoc`, `buf` và không chạy Docker daemon, trong khi `node v24.13.1` + `npm 11.8.0` sẵn sàng. `TypeScript` cho IO-bound API chia sẻ kiểu trực tiếp với Next.js frontend là lựa chọn được phép trong `architect/design.md` ("TypeScript — on the server when the component is IO-bound glue, a BFF... that shares its types with the frontend", "OpenAPI/JSON-schema where proto doesn't fit"), vẫn đảm bảo `strict: true` + `zod` runtime parsing tại mọi boundary.
- **Avatar SVG local (`public/avatars/*.svg`) thay cho `.webp`:** Vector SVG gọn nhẹ, sắc nét ở mọi độ phân giải và tạo trực tiếp không phụ thuộc công cụ xử lý ảnh ngoài.

---

## Rejected alternatives

1. **Dùng Go + Protobuf (`grpc-gateway`) khi máy chưa có toolchain:**
   - *Lý do loại:* Không thể chạy TDD inner loop (`go test`) hay codegen (`buf generate`) tại chỗ.
2. **Dùng Next.js API Routes thay cho service API riêng:**
   - *Lý do loại:* Làm mờ ranh giới `BE` và `FE` (`#4` vs `#5`), khó tách deploy/scale backend ở các phase sau.
