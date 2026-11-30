# E2E Test Report — Website giới thiệu Team

- **Date:** 2026-11-30T07:00:38.718Z
- **Environment:** Local built `@team/api` (`http://localhost:8080`) + `@team/web` (`http://localhost:3000`) (Docker daemon unavailable on host; fallback to local Node runtime)
- **Console errors:** 0

## Results

| Flow | Result | Screenshot |
|------|--------|------------|
| Flow 1 — Trang chủ Hero, CTA & 4 thẻ thành viên (Desktop 1440×900) | **PASS** | ![Flow 1 — Trang chủ Hero, CTA & 4 thẻ thành viên (Desktop 1440×900)](screenshots/2026-11-30T07-00-34/flow-1-home/01-hero-and-grid.png) |
| Flow 2 — Lọc theo vai trò (BE → All) | **PASS** | ![Flow 2 — Lọc theo vai trò (BE → All)](screenshots/2026-11-30T07-00-34/flow-2-filter/01-filter-be.png) |
| Flow 3 — Hồ sơ chi tiết /members/pm-01 & kênh liên hệ | **PASS** | ![Flow 3 — Hồ sơ chi tiết /members/pm-01 & kênh liên hệ](screenshots/2026-11-30T07-00-34/flow-3-detail/01-member-pm-01.png) |
| Flow 4 — Responsive Mobile (390×844, 1 cột, không tràn ngang) | **PASS** | ![Flow 4 — Responsive Mobile (390×844, 1 cột, không tràn ngang)](screenshots/2026-11-30T07-00-34/flow-4-mobile/01-mobile-grid.png) |
