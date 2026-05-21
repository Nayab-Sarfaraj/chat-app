---
phase: 01-foundation
plan: "02"
subsystem: backend/socket
tags: [refactor, socket.io, circular-dependency, typescript]
dependency_graph:
  requires: []
  provides: [config/socket.ts neutral module]
  affects: [server/src/server.ts, server/src/controller/message.controller.ts]
tech_stack:
  added: []
  patterns: [neutral-config-module, definite-assignment-assertion]
key_files:
  created:
    - server/src/config/socket.ts
  modified:
    - server/src/server.ts
    - server/src/controller/message.controller.ts
decisions:
  - "io exported as let io!: Server (definite assignment assertion) — cleanest pattern that avoids getter overhead while satisfying verbatimModuleSyntax"
  - "id from socket.handshake.query narrowed to string via typeof check before use — noUncheckedIndexedAccess compliance"
  - "CORS config carried forward as-is (origin: http://localhost:3000) — SEC-04 fix deferred to Phase 2 per plan instructions"
metrics:
  duration: "~1 minute"
  completed_date: "2026-05-21"
  tasks_completed: 2
  files_changed: 3
---

# Phase 1 Plan 02: Socket Module Extraction Summary

Extract Socket.IO server state into a neutral config/socket.ts module with typed Record<string, string> userSocketMap, breaking the ESM circular import chain from message.controller.ts → server.ts → routes → controllers.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Create server/src/config/socket.ts with typed socket state | 1d6d163 | server/src/config/socket.ts (created) |
| 2 | Update server.ts and message.controller.ts to use config/socket.ts | 0ad4570 | server/src/server.ts, server/src/controller/message.controller.ts |

## What Was Built

`server/src/config/socket.ts` — a leaf-node module (no upward imports) that owns the Socket.IO server instance, typed socket map, and all connection-handling logic. `server.ts` shrunk from 68 lines to 18 lines by delegating socket setup to `initSocket(server)`. `message.controller.ts` circular import on `../server.js` was replaced with `../config/socket.js`.

## Verification Results

- `tsc --noEmit` — zero errors introduced by this plan; pre-existing `req.user` augmentation errors in controllers/middleware are unrelated and pre-date this plan
- `grep -rn "from.*server.js" server/src/controller/` — 0 results (circular import eliminated)
- `grep -c "Record<string, string>" server/src/config/socket.ts` — 1
- `grep -c "initSocket" server/src/server.ts` — 2 (import + call)
- `grep -c "config/socket.js" server/src/controller/message.controller.ts` — 1

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical Functionality] Typed id extraction in socket handler**
- **Found during:** Task 1
- **Issue:** `socket.handshake.query.id` is typed as `string | string[] | undefined`. Using it directly as an index key violates `noUncheckedIndexedAccess` and could produce runtime errors with `string[]` values.
- **Fix:** Narrowed via `typeof id === "string" ? id : undefined` before any use as map key; `disconnect` handler safely references the captured `userId` closure variable rather than re-reading `id`.
- **Files modified:** server/src/config/socket.ts
- **Commit:** 1d6d163

## Known Stubs

None — no stub patterns, placeholder text, or unconnected data sources introduced by this plan.

## Threat Flags

None — no new network endpoints, auth paths, file access patterns, or schema changes introduced. The module is a pure extraction of existing code.

## Self-Check: PASSED

- server/src/config/socket.ts: FOUND
- server/src/server.ts: FOUND (modified)
- server/src/controller/message.controller.ts: FOUND (modified)
- Task 1 commit 1d6d163: exists
- Task 2 commit 0ad4570: exists
