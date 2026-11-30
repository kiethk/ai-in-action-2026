---
title: "Team website MVP uses contract-first Go+Next.js, /members/[id] route, and local seed avatars"
author: Kiethk
date: 2026-11-30
id: l-76961363
scope: repo
status: active
src: agent
touches:
  - docs/architecture/team-website.md
  - docs/pm/sprint-2026-W49.md
  - docs/product/team-members-seed.json
  - docs/product/team-website.md
  - user-story-team-website.md
---

## Decided
- In `docs/product/team-members-seed.json` and `docs/architecture/team-website.md`, `avatarUrl` uses local static paths (`/avatars/<id>.webp`) instead of external Dicebear/CDN URLs so the MVP renders offline and deterministically in Docker/E2E.
- Member detail opens as a dedicated route `/members/[id]` (`docs/product/team-website.md`) rather than a modal so recruiters/partners can share direct profile URLs.
- Backend API uses Go + `grpc-gateway` from `team.proto` with Next.js + `zod` generated clients instead of hand-rolled `fetch` types or Next.js API Routes, keeping FE and BE decoupled via a contract-first slice (`docs/pm/sprint-2026-W49.md`).
- MVP contact relies on `contacts` (`email`, `linkedin`, `github`) in `docs/product/team-members-seed.json`; contact form, team-wide featured projects, and Admin CMS stay deferred to P1/P2.

## Tried and ruled out
- Putting external avatar URLs or hand-written TypeScript fetch interfaces: rejected because external URLs add network flakiness in E2E and ungenerated interfaces drift from Go response shapes.
