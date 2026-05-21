---
phase: 01-foundation
reviewed: 2026-05-21T00:00:00Z
depth: standard
files_reviewed: 19
files_reviewed_list:
  - frontend/app.config.js
  - frontend/components/auth/SignInWithGoogle.tsx
  - frontend/hooks/useMessageAPI.ts
  - frontend/jest.config.js
  - frontend/lib/api.ts
  - frontend/lib/socket.ts
  - frontend/lib/supabase.ts
  - frontend/.env.example
  - frontend/package.json
  - server/src/config/socket.ts
  - server/src/controller/message.controller.ts
  - server/src/controller/user.controller.ts
  - server/src/models/conversation.model.ts
  - server/src/models/message.model.ts
  - server/src/routes/user.routes.ts
  - server/src/server.ts
  - server/vitest.config.ts
  - server/package.json
  - .gitignore
findings:
  critical: 1
  warning: 5
  info: 6
  total: 12
status: issues_found
---

# Phase 1: Code Review Report

**Reviewed:** 2026-05-21T00:00:00Z
**Depth:** standard
**Files Reviewed:** 19
**Status:** issues_found

## Summary

Phase 1 (Foundation) moved secrets and URLs into env-driven config (`app.config.js`,
`server/src/config/env.ts`), extracted the Socket.IO server into `server/src/config/socket.ts`
to break a circular import, removed dead code (`loadEnv.ts`, commented socket code), renamed
`updateUser` to `updateBio`, and added Jest/Vitest runners.

The mechanical work is mostly sound: hardcoded URLs and the previously committed Supabase
anon key are gone from working-tree source, `.env` files are gitignored, and the socket module
extraction is clean. However, the review found one BLOCKER and several WARNING-class defects
introduced or left exposed by the Phase 1 changes:

- The Supabase anon key removed from `supabase.ts` is **still present in committed git history**
  (commit `1db0803`), so the "secrets out of source" goal is only half complete.
- `app.config.js` populates an `extra` block that **no code reads** — the runtime still uses
  `process.env.EXPO_PUBLIC_*` directly, making `extra` dead config that will silently drift.
- Several config inconsistencies (CORS origin mismatch, server `env.ts` field never used) were
  touched by this phase and undermine the env-driven goal.

Pre-existing defects scheduled for later phases (broken `useAPI` default import in
`useSignUp.ts`, unauthenticated `register`/`deleteUser`/`get-all-user` routes, the hardcoded
fallback `supabaseId` in `deleteUser`) are noted only where the Phase 1 diff sits directly on
top of them; they are not counted as Phase 1 regressions.

## Critical Issues

### CR-01: Supabase anon key still committed in git history

**File:** `frontend/lib/supabase.ts` (history: commit `1db0803`)
**Issue:** Phase 1 replaced the hardcoded Supabase URL and anon key in `supabase.ts` with
`process.env.EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY`. The working tree is
now clean, but the previous version of the file — including the literal JWT anon key
(`eyJhbGciOiJIUzI1NiI...`) and project ref `eparjavyfbqguwxyeebo` — remains retrievable from
git history (`git show 1db0803:frontend/lib/supabase.ts`). Removing a secret from `HEAD`
without rotating it or purging history means the credential is still effectively public to
anyone with repo access. The stated phase goal ("secrets out of source") is not met.
**Fix:**
1. Rotate the exposed Supabase anon key in the Supabase dashboard so the leaked value is dead.
2. Purge it from history (e.g. `git filter-repo --replace-text` or BFG) if the repo is or will
   be shared, then force-push.
3. Apply the same treatment to any other secret in history — verify with
   `git log --all -S '<secret-fragment>'`.

   Note: a Supabase *anon* key is lower-risk than a service-role key (it is designed for
   client distribution and gated by RLS), but it should still be rotated since it was never
   meant to be in VCS and its lifetime/scope is now unknown.

## Warnings

### WR-01: `app.config.js` `extra` block is dead config — never read at runtime

**File:** `frontend/app.config.js:65-70`
**Issue:** The `extra` object exposes `apiUrl`, `socketUrl`, `supabaseUrl`, and
`supabaseAnonKey` via `Constants.expoConfig.extra`. A repo-wide grep found **no usage** of
`Constants`, `expoConfig`, or `extra.` anywhere in `frontend/`. The actual runtime
(`lib/api.ts`, `lib/socket.ts`, `lib/supabase.ts`) reads `process.env.EXPO_PUBLIC_*` directly.
This block is dead config that adds a second, unsynchronized source of truth for the same
values and will silently drift from the env vars over time.
**Fix:** Either delete the `extra` block entirely (preferred, since `EXPO_PUBLIC_*` vars are
already inlined at build time), or commit to `extra` and refactor `api.ts`/`socket.ts`/
`supabase.ts` to read `Constants.expoConfig?.extra?.*`. Do not keep both.

### WR-02: Server CORS allows all origins while socket CORS is locked to one

**File:** `server/src/server.ts:13`, `server/src/config/socket.ts:11-14`
**Issue:** Two inconsistent CORS policies were touched in this phase. The Express app uses
`cors({ origin: "*", credentials: true })` — and `origin: "*"` combined with
`credentials: true` is an invalid/ineffective combination (browsers reject credentialed
requests against a wildcard origin; the `credentials` flag is silently meaningless). Meanwhile
the Socket.IO server hardcodes `origin: "http://localhost:3000"`. Neither origin is
env-driven, contradicting the phase's env-driven-config goal, and `localhost:3000` does not
match the documented frontend (`.env.example` uses port `8080` for the API and a native Expo
client, not a `:3000` web app).
**Fix:** Drive both CORS origins from a single env var (e.g. `ALLOWED_ORIGINS`). Remove
`credentials: true` from the Express config unless a concrete allow-list of origins is set; a
wildcard with credentials is a configuration error.

### WR-03: `socket.ts` `message` handler broadcasts to every connected client

**File:** `server/src/config/socket.ts:24-27`
**Issue:** The extracted socket module's `"message"` handler does `io.emit("recieve", data)`,
broadcasting every message payload to **all** connected sockets regardless of sender or
intended recipient. In a chat app this leaks each user's messages to every other connected
client. The room-scoped `send_message` handler (lines 46-52) does this correctly, so the
`message` handler appears to be a stale/duplicate path. Because this code was moved verbatim
into a new module during the extraction, it is in scope for this review.
**Fix:** Remove the `"message"` / `"recieve"` handler if `send_message` supersedes it, or
scope it to the correct room/recipient socket (`io.to(roomId)` or `io.to(receiverSocketId)`).

### WR-04: `getCurrentUser` dereferences `data` after an error path that does not return

**File:** `frontend/components/auth/SignInWithGoogle.tsx:27-33`
**Issue:** `getCurrentUser` calls `supabase.auth.getUser()`; on `error` it sets state and logs
but does **not** return. Execution falls through to `setUser(data.user?.user_metadata ?? null)`.
While `data` is typically a defined object even on error, relying on that is fragile — if
Supabase returns `data` as `null`/`undefined` on a failure, `data.user` throws a TypeError and
crashes the component. The optional chaining is only on `.user?`, not on `data` itself.
**Fix:** Return early inside the `if (error)` block, or guard the access:
`setUser(data?.user?.user_metadata ?? null)`. Note `getCurrentUser` also appears to be unused
(no caller in this file) — see IN-04.

### WR-05: `useMessageAPI.useGetAllMessages` has no error handling

**File:** `frontend/hooks/useMessageAPI.ts:8-14`
**Issue:** `useGetAllMessages` does `const { data } = await api.get(...)` with no try/catch.
A network failure or non-2xx response (axios rejects on 4xx/5xx by default) throws an
unhandled rejection into whatever component calls it. Unlike `useSignUp.registerUser`, which
at least catches and returns the error, this hook leaves the caller fully exposed. This file
was changed in Phase 1 (path/return shape edited), so the gap is in scope.
**Fix:** Wrap in try/catch and return a typed result (e.g. `{ data, error }`), or document
that callers must catch. At minimum:
```ts
const useGetAllMessages = async (receiverId: string) => {
  try {
    const { data } = await api.get(`/message/${receiverId}`);
    return data;
  } catch (error) {
    console.error("useGetAllMessages failed", error);
    throw error; // or return a sentinel the caller can branch on
  }
};
```

## Info

### IN-01: Debug `console.log` artifacts left in changed files

**File:** `frontend/components/auth/SignInWithGoogle.tsx:31,45,54,79`,
`server/src/config/socket.ts:17,20,22,24,47,55`, `server/src/controller/message.controller.ts:78`
**Issue:** Multiple `console.log` debug statements remain in code touched by this phase —
`console.log("called")` on line 45 of `SignInWithGoogle.tsx`, raw error logs, and the socket
module logs every connection, user id, the full `userSocketMap`, and every message payload.
Logging full message payloads server-side is also a minor data-exposure concern.
**Fix:** Remove debug logs or route them through a leveled logger that is silenced in
production.

### IN-02: User-facing alert with placeholder text `"dssd"`

**File:** `frontend/components/auth/SignInWithGoogle.tsx:80`
**Issue:** The `default` branch of the Google sign-in error switch shows `Alert.alert("dssd")`
to the user — a placeholder string that ships a meaningless dialog on any unhandled sign-in
error code.
**Fix:** Replace with a real message, e.g.
`Alert.alert("Error", "Something went wrong during sign in. Please try again.")`.

### IN-03: Misspelled identifiers in socket and message modules

**File:** `server/src/config/socket.ts:26,62`, `server/src/controller/message.controller.ts:11,38,39,60,76`
**Issue:** Consistent misspellings: the socket event name `"recieve"`,
`getRecieverSocketId`, `recieverSocketId`, `recieverId`, and the error string
`"Reciever does not exits"` ("exits" should be "exists"). The event-name typo in particular is
load-bearing — any client must subscribe to the misspelled `"recieve"` string, so it cannot be
fixed unilaterally without a coordinated client change.
**Fix:** Rename to `receive` / `getReceiverSocketId` / `receiverId` and correct the error
string, updating both server and client together. Track as a follow-up since it crosses the
client/server boundary.

### IN-04: Unused state and dead function in `SignInWithGoogle.tsx`

**File:** `frontend/components/auth/SignInWithGoogle.tsx:20-22,23-34,91-102`
**Issue:** `state`/`setState`, `userInfo`/`setUserInfo`, and `user`/`setUser` are declared but
the component renders only a single sign-in button — none of these values are read in JSX.
`getCurrentUser` and `handleLogout` are defined but never invoked or wired to any UI. This is
dead code carried alongside the Phase 1 edits on this file.
**Fix:** Remove the unused state hooks and the `getCurrentUser`/`handleLogout` functions, or
wire them into the component if they are intended functionality.

### IN-05: `fetchUserAndSession` destructured but unused in `useSocket`

**File:** `frontend/lib/socket.ts:4`
**Issue:** `useSocket` destructures `{ user, fetchUserAndSession }` from `useUserStore()` but
only uses `user`. `fetchUserAndSession` is unused. The Phase 1 diff edited the lines directly
around this destructure.
**Fix:** Drop `fetchUserAndSession` from the destructure: `const { user } = useUserStore()`.

### IN-06: Server `env.ts` exposes `SUPABASE_ANON_KEY` that is never consumed

**File:** `server/src/config/env.ts:8` (referenced via `server/src/config/supabase.ts`)
**Issue:** `ENV` defines `SUPABASE_ANON_KEY`, but `supabase.ts` uses `ENV.SUPABASE_ROLE_KEY`
and no other server file reads `SUPABASE_ANON_KEY`. It is dead config. Also note every `ENV.*`
field is cast `as string` with no validation — if a required var is missing the server boots
with `undefined` silently coerced, which only fails later. This config module is part of the
env-driven-config work this phase delivered.
**Fix:** Remove the unused `SUPABASE_ANON_KEY` field, or validate `ENV` at startup (fail fast
if any required key is missing) so misconfiguration surfaces immediately rather than as a
runtime error deep in a request.

---

## Note on out-of-scope pre-existing defects (not counted above)

For traceability, these defects are visible in or adjacent to the reviewed files but were
flagged by the phase brief as scheduled for Phase 2-4 and are **not** Phase 1 regressions:

- `frontend/hooks/useSignUp.ts` imports a default `useAPI` from `@/lib/api`, but `api.ts` has
  no default export (and never did, per git history). `useSignUp.ts` was not changed in
  Phase 1.
- `server/src/routes/user.routes.ts`: `register`, `deleteUser`, and `get-all-user` have no
  `isAuthenticated` middleware; `deleteUser` falls back to a hardcoded `supabaseId`
  (`40d7b1d9-...`) when `req.user` is absent, allowing an unauthenticated caller to soft-delete
  a specific real user. Pre-existing — slated for the auth-hardening phase.

---

_Reviewed: 2026-05-21T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
