---
title: "Team website MVP uses contract-first TypeScript OpenAPI+zod, /members/[id], and local SVG avatars"
author: Kiethk
date: 2026-11-30
id: l-96bb8fdc
scope: repo
status: active
replaces: l-76961363
src: agent
touches:
  - docs/architecture/team-website.md
  - docs/pm/sprint-2026-W49.md
  - docs/product/team-members-seed.json
  - docs/product/team-website.md
  - user-story-team-website.md
---

## Decided
- In `docs/architecture/team-website.md` and `docs/product/team-members-seed.json`, switched backend `apps/api` to Node 24 LTS TypeScript ESM + `zod`/OpenAPI (`packages/contracts`) and `avatarUrl` to `/avatars/<id>.svg`, because `go`/`protoc`/`buf` are not installed on this environment while `node v24.13.1` is available and TypeScript is sanctioned in `open-sdlc-skills/architect/design.md` for IO-bound backends sharing schemas with Next.js (`apps/web`).
- Kept route `/members/[id]` (`docs/product/team-website.md`), local `data/members.json` seed, and P1/P2 deferrals unchanged.

## Tried and ruled out
- Go + `grpc-gateway` (`team.proto`) and `.webp` generation with Python PIL: ruled out after probing `go`, `protoc`, `buf` (all absent) and Python `PIL` (`ModuleNotFoundError`).
