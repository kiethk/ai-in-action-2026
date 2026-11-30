---
title: Browser E2E requires bound fetch wrapper and dot-notation NEXT_PUBLIC env vars
author: Kiethk
date: 2026-11-30
branch: feat/8-playwright-e2e
id: l-522636b7
scope: repo
status: active
src: agent
touches:
  - apps/web/src/lib/api.ts
  - apps/web/tsconfig.tsbuildinfo
  - package-lock.json
  - package.json
  - packages/contracts/package.json
  - packages/contracts/src/client.ts
---

## Decided
- In `packages/contracts/src/client.ts`, wrap `fetch` calls via `(input, init) => fetcher(input, init)` instead of storing `this.fetcher = globalThis.fetch`, and export `./dist/index.js` from `packages/contracts/package.json` for compiled Node ESM (`apps/api`).
- In `apps/web/src/lib/api.ts`, read `process.env.NEXT_PUBLIC_API_BASE_URL` with dot notation instead of bracket notation.

## Tried and ruled out
- Direct `this.fetcher(...)` and `process.env["NEXT_PUBLIC_API_BASE_URL"]`: both passed Vitest/jsdom unit tests, then failed in real Chromium Playwright E2E (`Illegal invocation` on `window.fetch` and unreplaced env lookup in Next.js Webpack).
