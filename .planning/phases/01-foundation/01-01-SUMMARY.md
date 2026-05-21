---
phase: 01-foundation
plan: 01
subsystem: infra
tags: [expo, env-vars, supabase, google-oauth, socket.io, axios, gitignore]

requires: []
provides:
  - "frontend/app.config.js: dynamic Expo config reading all EXPO_PUBLIC_* vars at bundle time"
  - "frontend/lib/api.ts: env-driven Axios baseURL (EXPO_PUBLIC_API_URL)"
  - "frontend/lib/socket.ts: env-driven Socket.IO URL (EXPO_PUBLIC_SOCKET_URL)"
  - "frontend/lib/supabase.ts: env-driven Supabase client (EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY)"
  - "frontend/components/auth/SignInWithGoogle.tsx: env-driven Google OAuth client IDs"
  - "frontend/.env.example: template with all seven EXPO_PUBLIC_* keys and placeholder values"
  - ".gitignore: root-level gitignore covering frontend/.env and server/.env"
affects: [02-foundation, 03-foundation, all frontend phases]

tech-stack:
  added: []
  patterns:
    - "EXPO_PUBLIC_* env var pattern for React Native/Expo: prefix guarantees inlining at bundle time, accessible via process.env.EXPO_PUBLIC_* in lib/ files"
    - "app.config.js CommonJS module pattern: replaces static app.json to allow process.env reads at Expo CLI config evaluation time"
    - "Fallback pattern: process.env.EXPO_PUBLIC_X ?? 'fallback' keeps simulators working when .env is absent"

key-files:
  created:
    - frontend/app.config.js
    - frontend/.env.example
    - .gitignore
  modified:
    - frontend/lib/api.ts
    - frontend/lib/socket.ts
    - frontend/lib/supabase.ts
    - frontend/components/auth/SignInWithGoogle.tsx
  deleted:
    - frontend/app.json

key-decisions:
  - "app.config.js replaces app.json: static JSON cannot reference process.env; CommonJS module evaluated by Expo CLI can"
  - "EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME stored as its own env var (full reverse-client-ID string) rather than reconstructed from client ID at runtime — simpler and less error-prone"
  - "frontend/.env not committed; frontend/.env.example committed with placeholders — real credentials stay off git history"
  - "Fallback strings retained in api.ts and socket.ts so local simulators work without a .env file during casual development"

patterns-established:
  - "All frontend env config lives in EXPO_PUBLIC_* vars declared in frontend/.env (gitignored) and documented in frontend/.env.example"
  - "app.config.js is the single source of truth for Expo build-time config; app.json is deleted"

requirements-completed: [CFG-01, SEC-06]

duration: 3min
completed: 2026-05-21
---

# Phase 1 Plan 1: Environment Variable Configuration Summary

**All hardcoded Supabase credentials, Google OAuth client IDs, and server URLs replaced with EXPO_PUBLIC_* env vars; app.json converted to dynamic app.config.js; .env.example and .gitignore added**

## Performance

- **Duration:** ~3 min
- **Started:** 2026-05-21T14:47:55Z
- **Completed:** 2026-05-21T14:51:15Z
- **Tasks:** 3
- **Files modified:** 7 (4 modified, 2 created, 1 deleted, 1 new .gitignore)

## Accomplishments

- Converted static `frontend/app.json` to dynamic `frontend/app.config.js` that reads `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME` for `CFBundleURLSchemes` and `iosUrlScheme`, and forwards all four `EXPO_PUBLIC_*` vars into `expo.extra`
- Replaced all hardcoded credentials and IP addresses in `frontend/lib/` (api.ts, socket.ts, supabase.ts) and `frontend/components/auth/SignInWithGoogle.tsx` with `process.env.EXPO_PUBLIC_*` reads
- Created `frontend/.env` (gitignored) with real development values and `frontend/.env.example` (committed) with placeholder-only values; updated root `.gitignore` to cover `frontend/.env` and `server/.env`

## Task Commits

Each task was committed atomically:

1. **Task 1: Convert app.json to app.config.js** - `a4ef1a2` (feat)
2. **Task 2: Replace hardcoded URLs and credentials in lib/ and auth component** - `9d8563c` (feat)
3. **Task 3: Create .env files and update .gitignore** - `c758cab` (feat)

**Plan metadata:** (docs commit — see below)

## Files Created/Modified

- `frontend/app.config.js` - Dynamic Expo config; reads `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME` for native URL scheme and `iosUrlScheme`; exposes all four vars via `expo.extra`
- `frontend/app.json` - DELETED; replaced by app.config.js
- `frontend/lib/api.ts` - `baseURL` now reads `process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8080/api"`
- `frontend/lib/socket.ts` - `io()` URL now reads `process.env.EXPO_PUBLIC_SOCKET_URL ?? "http://localhost:8080"`; removed dead commented-out socket block
- `frontend/lib/supabase.ts` - `createClient()` args now read `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `frontend/components/auth/SignInWithGoogle.tsx` - `GoogleSignin.configure()` reads `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` and `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`
- `frontend/.env.example` - All seven `EXPO_PUBLIC_*` keys with placeholder values (committed)
- `.gitignore` - Root gitignore with `.env`, `*.env`, `!*.env.example`, `frontend/.env`, `server/.env`

## Decisions Made

- Used a dedicated `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME` env var for the full reverse-client-ID string rather than reconstructing it from the client ID — avoids string manipulation in the config file and keeps the intent explicit.
- Retained fallback strings (`?? "http://localhost:8080/api"`) in api.ts and socket.ts so the app builds and runs on local simulators without requiring a `.env` file.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

Developers cloning the repository need to create `frontend/.env` from the example:

```bash
cp frontend/.env.example frontend/.env
# Then fill in real values for your environment
```

Required env vars (with real values for the development environment already provided in `.env`):
- `EXPO_PUBLIC_API_URL` — Backend API base URL
- `EXPO_PUBLIC_SOCKET_URL` — Socket.IO server URL
- `EXPO_PUBLIC_SUPABASE_URL` — Supabase project URL
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon key
- `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` — Google OAuth web client ID
- `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` — Google OAuth iOS client ID
- `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME` — Full reverse iOS client ID scheme

## Next Phase Readiness

- All hardcoded credentials removed from source; no credentials will appear in git history going forward
- `frontend/.env` (gitignored) contains the real development values needed to run the app
- Plans 02 and 03 of Phase 1 can proceed — env config is now clean and stable

---
*Phase: 01-foundation*
*Completed: 2026-05-21*
