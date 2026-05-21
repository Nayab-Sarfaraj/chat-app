---
phase: 01-foundation
plan: "03"
subsystem: cleanup/testing
tags: [dead-code, refactor, vitest, jest-expo, test-harness]
dependency_graph:
  requires: [01-01, 01-02]
  provides:
    - "server/vitest.config.ts: Vitest config for ESM + Node 22 environment (passWithNoTests)"
    - "frontend/jest.config.js: jest-expo preset config (passWithNoTests)"
    - "server/src/controller/user.controller.ts: updateBio — bio-only update scoped by name"
    - "server/src/routes/user.routes.ts: PATCH route wired to updateBio"
  affects:
    - server/src/controller/user.controller.ts
    - server/src/routes/user.routes.ts
    - server/src/models/message.model.ts
    - server/src/models/conversation.model.ts
    - frontend/hooks/useMessageAPI.ts
tech_stack:
  added:
    - "vitest ^4.1.7 — server/ test runner (ESM-native, Node 22 target)"
    - "jest-expo — frontend/ test runner (official Expo jest preset)"
    - "jest — required peer for jest-expo"
    - "@types/jest — TypeScript types for jest assertions"
  patterns:
    - "vitest run (not watch) in test script — exits after completion for CI compatibility"
    - "passWithNoTests: true in both Vitest and jest-expo configs — phases 2-4 populate tests incrementally"
    - "ESM-compatible vitest.config.ts using import/export (not require) — required by server type:module"
key_files:
  created:
    - server/vitest.config.ts
    - frontend/jest.config.js
  modified:
    - server/src/controller/user.controller.ts
    - server/src/routes/user.routes.ts
    - server/src/models/message.model.ts
    - server/src/models/conversation.model.ts
    - frontend/hooks/useMessageAPI.ts
    - server/package.json
    - frontend/package.json
  deleted:
    - server/src/utils/loadEnv.ts
decisions:
  - "updateBio replaces updateUser: rename aligns the export name with actual behavior (bio-only update) — prevents future callers assuming other user fields are accepted (T-03-01)"
  - "Vitest chosen over Jest for server/: native ESM support requires no transform config; jest-expo is React Native-specific and not appropriate for the server"
  - "vitest run (not vitest --watch) in test script: run mode exits after completion; watch mode is for development only; CI needs exit-code-based completion"
  - "passWithNoTests: true in both configs: phases 2+ add tests incrementally; an empty test suite should not block CI in Phase 1"
metrics:
  duration: "~4 min"
  completed_date: "2026-05-21"
  tasks_completed: 2
  files_changed: 9
---

# Phase 1 Plan 03: Dead Code Removal and Test Harness Setup Summary

Remove dead code (loadEnv.ts, orphaned messageSchema declarations, hardcoded UUID), rename updateUser to updateBio for behavioral clarity, and install Vitest (server) + jest-expo (frontend) with passWithNoTests so both sides exit 0 immediately.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Remove dead code — loadEnv.ts, orphaned messageSchema, hardcoded UUID | 68d8a02 | server/src/utils/loadEnv.ts (deleted), message.model.ts, conversation.model.ts, frontend/hooks/useMessageAPI.ts |
| 2 | Rename updateUser to updateBio; install + configure test runners | 65bea74 | user.controller.ts, user.routes.ts, server/package.json, server/vitest.config.ts, frontend/package.json, frontend/jest.config.js, package-lock.json (both) |

## What Was Built

`loadEnv.ts` deleted — the file defined a `loadEnv()` function that was never called in the production path (`server/src/index.ts` uses `import "dotenv/config"` directly). Verified no other file imported it before deletion.

Orphaned `const messageSchema = new mongoose.Schema({})` declaration removed from line 2 of both `message.model.ts` and `conversation.model.ts`. These were unused stubs that shadowed nothing (the real schemas are named `MessageSchema` and `ConversationSchema` respectively).

`useMessageAPI.ts` — the hardcoded test UUID `7117ba0b-3853-4003-8a95-073602ceca3f` in the `api.get()` call replaced with a `receiverId: string` parameter. The hook was not imported anywhere, making the signature change safe.

`updateUser` renamed to `updateBio` in `user.controller.ts` (export name only — function body unchanged, still scopes update to `{ bio: req.body.bio }`). Import and `router.patch()` reference in `user.routes.ts` updated to match.

Vitest installed in `server/` with `vitest.config.ts` (environment: "node", passWithNoTests: true). Test script `"test": "vitest run"` added to `server/package.json`. `cd server && npm test` exits 0.

jest-expo + jest + @types/jest installed in `frontend/`. `frontend/jest.config.js` created (preset: "jest-expo", passWithNoTests: true). Test script `"test": "jest"` added to `frontend/package.json`. `npm test` (from frontend/) exits 0.

## Verification Results

- `test ! -f server/src/utils/loadEnv.ts` → passes (file deleted)
- `grep -rn "loadEnv" server/src/` → 0 results
- `grep -c "const messageSchema" server/src/models/message.model.ts` → 0
- `grep -c "const messageSchema" server/src/models/conversation.model.ts` → 0
- `grep -c "7117ba0b" frontend/hooks/useMessageAPI.ts` → 0
- `grep -c "receiverId" frontend/hooks/useMessageAPI.ts` → 2 (parameter + template literal)
- `grep -c "export const updateBio" server/src/controller/user.controller.ts` → 1
- `grep -c "export const updateUser" server/src/controller/user.controller.ts` → 0
- `grep -c "updateBio" server/src/routes/user.routes.ts` → 2 (import + route usage)
- `grep -c "updateUser" server/src/routes/user.routes.ts` → 0
- `cd server && npm test` → exits 0 (vitest run, no test files found)
- `cd frontend && npm test` → exits 0 (jest, no tests found)

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

`frontend/hooks/useMessageAPI.ts` — the hook itself is still a stub (no caller wires it to a screen). The hardcoded UUID was removed and a `receiverId` parameter was added per plan. The hook's remaining stub nature is pre-existing and out of scope for this plan; future plans will wire it to the chat screen.

## Threat Flags

None — no new network endpoints, auth paths, file access patterns, or schema changes introduced. The rename of `updateBio` makes the existing body-scoping behavior explicit (T-03-01 mitigated by rename + existing `{ bio: req.body.bio }` scoping).

## Self-Check: PASSED

- server/vitest.config.ts: FOUND
- frontend/jest.config.js: FOUND
- server/src/controller/user.controller.ts: FOUND (contains updateBio)
- server/src/routes/user.routes.ts: FOUND (contains updateBio)
- server/src/utils/loadEnv.ts: CORRECTLY ABSENT
- Task 1 commit 68d8a02: exists
- Task 2 commit 65bea74: exists
