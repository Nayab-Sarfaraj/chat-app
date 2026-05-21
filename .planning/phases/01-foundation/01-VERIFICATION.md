---
phase: 01-foundation
verified: 2026-05-21T00:00:00Z
status: human_needed
score: 4/5 must-haves verified
overrides_applied: 0
human_verification:
  - test: "Rotate the exposed Supabase anon key in the Supabase project dashboard and confirm the old key no longer authenticates"
    expected: "The old anon key (eyJhbGciOiJIUzI1NiI... / project ref eparjavyfbqguwxyeebo) is invalidated; a new key is in use via the .env file; git history purge (filter-repo or BFG) is performed or the repo is confirmed private and the risk is accepted"
    why_human: "Key rotation and optional git-history rewriting are out-of-band administrative actions that cannot be performed or verified programmatically. The leaked credential is in commit 1db0803 (retrievable with: git show 1db0803:frontend/lib/supabase.ts) and is permanently accessible to anyone with repo access until rotated or history is purged."
---

# Phase 1: Foundation Verification Report

**Phase Goal:** The codebase has no hardcoded URLs or credentials, no dead code, a broken circular import is resolved, and test runners are installed and passing on both `frontend/` and `server/`
**Verified:** 2026-05-21
**Status:** human_needed — 4/5 truths VERIFIED, 1 truth requires human action (SEC-06 credential rotation)
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | App connects to backend using env-var-driven URLs on any device — no hardcoded IP or localhost string in committed source | VERIFIED | `frontend/lib/api.ts:6` uses `process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8080/api"`; `frontend/lib/socket.ts:8` uses `process.env.EXPO_PUBLIC_SOCKET_URL ?? "http://localhost:8080"`; `frontend/app.config.js` uses `process.env.EXPO_PUBLIC_*` for all config values; zero occurrences of `10.55.199.45` or raw IP in committed source |
| 2 | Supabase keys and Google OAuth client IDs are absent from committed source files; they load from `.env` / `EXPO_PUBLIC_*` variables — **working tree clean; git history contains the leaked key in commit 1db0803** | PARTIAL — working tree VERIFIED, history BLOCKER (human action required) | Working tree: `supabase.ts` reads `process.env.EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`; `SignInWithGoogle.tsx` reads `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID/IOS_CLIENT_ID`; `.env.example` has placeholders only; zero hits for `eparjavyfbqguwxyeebo` or `eyJhbGciOiJIUzI1NiI` in working-tree source. History: `git show 1db0803:frontend/lib/supabase.ts` exposes the full anon key JWT and project ref — confirmed by code review CR-01 and independently verified |
| 3 | Socket module (`io`, `userSocketMap`, `getRecieverSocketId`) lives in `server/src/config/socket.ts`; importing it from `message.controller.ts` produces no circular-dependency warning | VERIFIED | `server/src/config/socket.ts` exports `io`, `userSocketMap`, `getRecieverSocketId`, `initSocket`; only imports are `socket.io` and `node:http` (leaf node, no upward deps); `message.controller.ts:11` imports from `../config/socket.js` (not `../server.js`); `server.ts:7,18` imports and calls `initSocket`; zero occurrences of `from.*server.js` in any controller |
| 4 | `loadEnv.ts`, orphaned `messageSchema` declarations, and hardcoded test UUIDs are gone from the codebase | VERIFIED | `server/src/utils/loadEnv.ts` absent (confirmed); `grep -c "const messageSchema"` on both model files returns 0; `grep "7117ba0b-3853-4003-8a95-073602ceca3f" frontend/hooks/useMessageAPI.ts` returns 0; `useMessageAPI.ts` now accepts `receiverId: string` parameter; `updateUser` renamed to `updateBio` in controller and route |
| 5 | `npm test` runs and exits 0 on both `frontend/` and `server/` with zero failures | VERIFIED | `cd server && npm test` exits 0 (Vitest v4.1.7, "No test files found, exiting with code 0"); `cd frontend && npm test` exits 0 (jest-expo, "No tests found, exiting with code 0") |

**Score:** 4/5 truths verified (Truth 2 is partially verified — working tree is clean, but the key in git history requires human action before the SEC-06 "secrets out of source" contract is fully met)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/app.config.js` | Dynamic Expo config reading EXPO_PUBLIC_* | VERIFIED | Exists; reads `process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME`, `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_SOCKET_URL`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` via `extra` block and plugin config |
| `frontend/lib/api.ts` | Axios instance with env-driven baseURL | VERIFIED | `baseURL: process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8080/api"` |
| `frontend/lib/socket.ts` | Socket.IO connection using env-driven URL | VERIFIED | `io(process.env.EXPO_PUBLIC_SOCKET_URL ?? "http://localhost:8080", ...)` |
| `frontend/lib/supabase.ts` | Supabase client using env-driven URL and anon key | VERIFIED | `createClient(process.env.EXPO_PUBLIC_SUPABASE_URL ?? "", process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "", ...)` |
| `frontend/components/auth/SignInWithGoogle.tsx` | Google signin configured from env var | VERIFIED | `GoogleSignin.configure({ webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? "", iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? "" })` |
| `frontend/.env.example` | Template with all required EXPO_PUBLIC_* keys, placeholder values only | VERIFIED | 7 keys present; zero occurrences of real project ref or JWT; `git check-ignore` confirms it is NOT ignored |
| `.gitignore` | Covers frontend/.env and server/.env | VERIFIED | Contains `frontend/.env`, `server/.env`, `*.env`, `!*.env.example`; `git check-ignore -v frontend/.env` confirms it is ignored |
| `server/src/config/socket.ts` | Socket.IO server instance, typed userSocketMap, initSocket, getRecieverSocketId | VERIFIED | All four exports present; `userSocketMap` typed as `Record<string, string>`; `io` exported as `let io!: Server`; imports only `socket.io` and `node:http` |
| `server/src/server.ts` | Express + Socket.IO wired through config/socket.ts | VERIFIED | Calls `initSocket(server)` at line 18; no inline `new Server(`, no `userSocketMap`, no `getRecieverSocketId` |
| `server/src/controller/message.controller.ts` | sendMessage imports from config/socket.ts | VERIFIED | Line 11: `import { getRecieverSocketId, io } from "../config/socket.js"` |
| `server/src/controller/user.controller.ts` | updateBio (renamed from updateUser) | VERIFIED | `export const updateBio` at line 68; no `export const updateUser` |
| `server/src/routes/user.routes.ts` | PATCH route wired to updateBio | VERIFIED | Imports `updateBio`; `router.patch("/", isAuthenticated, updateBio)` |
| `server/vitest.config.ts` | Vitest config with passWithNoTests | VERIFIED | `environment: "node"`, `passWithNoTests: true` |
| `frontend/jest.config.js` | jest-expo preset with passWithNoTests | VERIFIED | `preset: "jest-expo"`, `passWithNoTests: true` |
| `server/package.json` | test script runs vitest | VERIFIED | `"test": "vitest run"` |
| `frontend/package.json` | test script runs jest-expo | VERIFIED | `"test": "jest"` |
| `server/src/utils/loadEnv.ts` | Should be ABSENT | VERIFIED | File does not exist; no remaining `loadEnv` references in `server/src/` |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `server/src/server.ts` | `server/src/config/socket.ts` | `import { initSocket }` | WIRED | Lines 7+18: imports and calls `initSocket(server)` |
| `server/src/controller/message.controller.ts` | `server/src/config/socket.ts` | `import { getRecieverSocketId, io }` | WIRED | Line 11 confirmed |
| `server/src/routes/user.routes.ts` | `server/src/controller/user.controller.ts` | `import { updateBio }` | WIRED | Import and router.patch usage both reference `updateBio` |
| `frontend/lib/api.ts` | env var `EXPO_PUBLIC_API_URL` | `process.env.EXPO_PUBLIC_API_URL` | WIRED | Line 6 confirmed |
| `frontend/lib/supabase.ts` | env vars `EXPO_PUBLIC_SUPABASE_*` | `process.env.EXPO_PUBLIC_SUPABASE_URL/ANON_KEY` | WIRED | Lines 5-6 confirmed |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Server test runner exits 0 | `cd server && npm test` | "No test files found, exiting with code 0" | PASS |
| Frontend test runner exits 0 | `cd frontend && npm test -- --watchAll=false` | "No tests found, exiting with code 0" | PASS |
| Circular import eliminated | `grep -rn "from.*server.js" server/src/controller/` | 0 results | PASS |
| loadEnv.ts absent | `test -f server/src/utils/loadEnv.ts` | File absent | PASS |
| Hardcoded credentials absent from working tree | `grep -rn "eparjavyfbqguwxyeebo\|eyJhbGciOiJIUzI1NiI\|1073968709743" frontend/lib/ frontend/components/ frontend/app.config.js` | 0 results | PASS |
| Supabase key in git history | `git show 1db0803:frontend/lib/supabase.ts` | Key and project ref present | FAIL (human action required) |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|------------|------------|-------------|--------|----------|
| CFG-01 | 01-01-PLAN.md | API and socket base URLs are env-driven — no hardcoded localhost or device IP | SATISFIED | `api.ts` reads `EXPO_PUBLIC_API_URL`; `socket.ts` reads `EXPO_PUBLIC_SOCKET_URL`; device IP `10.55.199.45` absent from working tree |
| SEC-06 | 01-01-PLAN.md | Supabase credentials and Google OAuth client IDs read from env config, not hardcoded in source | PARTIALLY SATISFIED — working tree clean, history not purged | Working-tree source is clean; git history at commit `1db0803` retains the full Supabase anon key JWT and project ref; key rotation is required for full satisfaction |
| MSG-06 | 01-02-PLAN.md | Socket `io` and `getRecieverSocketId` live in a neutral module, removing the circular import | SATISFIED | `config/socket.ts` is a leaf-node module; `message.controller.ts` imports from `config/socket.js`; zero `from.*server.js` in controllers |
| BE-01 | 01-02-PLAN.md | `userSocketMap` is typed as `Record<string, string>` | SATISFIED | `server/src/config/socket.ts:6`: `export const userSocketMap: Record<string, string> = {}` |
| BE-02 | 01-03-PLAN.md | Dead code removed — `loadEnv.ts`, orphaned `messageSchema` declarations, hardcoded test UUIDs | SATISFIED | `loadEnv.ts` absent; `const messageSchema` count = 0 in both model files; UUID `7117ba0b` absent from `useMessageAPI.ts` |
| BE-03 | 01-03-PLAN.md | `updateUser` scoped to match its actual behavior (renamed to bio-only) | SATISFIED | `export const updateBio` in controller; `updateBio` in import and route; body still scoped to `{ bio: req.body.bio }` |
| TEST-01 | 01-03-PLAN.md | Test runners set up for both frontend and backend | SATISFIED | `vitest run` exits 0 in `server/`; `jest` exits 0 in `frontend/`; both configs have `passWithNoTests: true` |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `server/src/config/socket.ts` | 26 | `io.emit("recieve", data)` — broadcasts to ALL connected clients | Warning (pre-existing, carried forward) | All connected users receive every message; scheduled for Phase 3 (MSG-04) |
| `server/src/config/socket.ts` | 17,20,22,24,47,55 | Multiple `console.log` debug statements | Info | Logs full `userSocketMap` and message payloads to stdout in production |
| `frontend/components/auth/SignInWithGoogle.tsx` | 80 | `Alert.alert("dssd")` — placeholder error message | Info | Meaningless dialog shown to users on unhandled sign-in errors |
| `frontend/lib/socket.ts` | 4 | `fetchUserAndSession` destructured but unused | Info | Dead destructure; no functional impact |
| `frontend/components/auth/SignInWithGoogle.tsx` | 27-34 | `getCurrentUser` does not return early on error — fall-through to `data.user` access | Warning | Fragile: if Supabase returns `null` for `data` on error, accessing `data.user` throws a TypeError |
| `server/src/config/env.ts` | 8 | `SUPABASE_ANON_KEY` field defined but never consumed | Info | Dead config; server uses `SUPABASE_ROLE_KEY` |
| `frontend/app.config.js` | 65-70 | `extra` block populated but no code reads `Constants.expoConfig.extra` | Warning | Dead config; runtime reads `process.env.EXPO_PUBLIC_*` directly; this block will silently drift |

No `TBD`, `FIXME`, or `XXX` markers found in files modified by this phase.

### Human Verification Required

#### 1. SEC-06: Rotate the leaked Supabase anon key

**Test:** Log in to the Supabase dashboard for project `eparjavyfbqguwxyeebo`. Navigate to Project Settings > API. Rotate (regenerate) the anon key. Update `frontend/.env` with the new key. Optionally purge git history using `git filter-repo --replace-text` or BFG Repo-Cleaner and force-push if the repository is or will be public.

**Expected:** The old anon key `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVwYXJqYXZ5ZmJxZ3V3eHllZWJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYxMjc5NjUsImV4cCI6MjA3MTcwMzk2NX0.dls7Xtt2Xn9pLaMzSyi2It1J09uPJghE-H0C9Gf8Q9s` no longer authenticates against the Supabase API. The application continues to work with the rotated key from `.env`.

**Why human:** Key rotation is an administrative action in the Supabase dashboard and cannot be automated. Git history rewriting requires deliberate developer action (`git filter-repo` / BFG) and force-push coordination. The risk level depends on whether this repo is or will be shared — only the developer can make that call. Note: a Supabase *anon* key is lower-risk than a service-role key (it is client-distributed and gated by RLS), so the developer may choose to accept the residual risk and document that decision rather than purging history.

### Gaps Summary

The working tree is fully clean and all 7 requirements are mechanically implemented. The single outstanding item is the Supabase anon key that remains accessible in git history at commit `1db0803`. This was committed before Phase 1 began (it is the pre-phase "mvp done" commit) and Phase 1 correctly removed it from the working tree but did not rotate or purge it.

The code review (01-REVIEW.md) classified this as CR-01 BLOCKER. For the purpose of this verification, the _working-tree goal_ of Phase 1 is satisfied. The git history exposure is a security hygiene action that requires developer decision and is surfaced here as a human verification item. All other truths — env-driven config, socket extraction, dead code removal, and test harness — are fully VERIFIED against the actual codebase.

---

_Verified: 2026-05-21_
_Verifier: Claude (gsd-verifier)_
