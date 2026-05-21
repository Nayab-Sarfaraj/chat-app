# Roadmap: CampusConnect — MVP Hardening

## Overview

This milestone hardens the existing chat-app MVP before any new product pillars are
added. The 32 requirements fix documented defects — broken real-time delivery, socket
sprawl, unauthenticated routes, missing pagination, hardcoded credentials, and zero test
coverage. Phases are sequenced so each layer of fixes is stable before the next depends
on it: environment and structural plumbing first, security second, core real-time
messaging third, then frontend quality and performance last.

## Phases

**Phase Numbering:**

- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation** - Env config, dead code removal, socket module extraction, and test runner setup (completed 2026-05-21)
- [ ] **Phase 2: Security & Auth** - Auth guards on unprotected routes, CORS, credential hygiene, and token refresh
- [ ] **Phase 3: Messaging Reliability** - Fix real-time receive, eliminate socket sprawl, targeted delivery, and conversation integrity
- [ ] **Phase 4: Frontend Quality & Performance** - Frontend bug fixes, error boundary, pagination, DB indexes, and regression tests

## Phase Details

### Phase 1: Foundation

**Goal**: The codebase has no hardcoded URLs or credentials, no dead code, a broken circular-import is resolved, and test runners are installed and passing on both sides
**Depends on**: Nothing (first phase)
**Requirements**: CFG-01, SEC-06, MSG-06, BE-01, BE-02, BE-03, TEST-01
**Success Criteria** (what must be TRUE):

  1. The app connects to the backend using env-variable-driven URLs on any device — a developer can change the target server without touching source files
  2. Supabase keys and Google OAuth client IDs are absent from committed source; they load from `.env` / `EXPO_PUBLIC_*` variables
  3. The socket module (`io`, `userSocketMap`, `getRecieverSocketId`) lives in a neutral `config/socket.ts` file; importing it from `message.controller.ts` produces no circular-dependency warning
  4. `loadEnv.ts`, orphaned `messageSchema` declarations, and the hardcoded test UUIDs are gone from the codebase
  5. `npm test` (or equivalent) runs and exits cleanly on both `frontend/` and `server/` with zero failures (even with no test cases yet)

**Plans**: 3 plans

Plans:
**Wave 1**

- [x] 01-01-PLAN.md — Frontend env config: replace hardcoded URLs and credentials with EXPO_PUBLIC_* vars (CFG-01, SEC-06)
- [x] 01-02-PLAN.md — Socket module extraction: create config/socket.ts, break circular import, type userSocketMap (MSG-06, BE-01)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 01-03-PLAN.md — Dead code removal, updateBio rename, test runner setup (BE-02, BE-03, TEST-01)

### Phase 2: Security & Auth

**Goal**: Every API route that touches user data is behind `isAuthenticated`, CORS is locked to the real client origin, sensitive data never appears in server logs, and expired tokens are automatically refreshed rather than silently failing
**Depends on**: Phase 1
**Requirements**: SEC-01, SEC-02, SEC-03, SEC-04, SEC-05, REL-01, REL-03
**Success Criteria** (what must be TRUE):

  1. An unauthenticated HTTP request to `DELETE /api/user` and `GET /api/user/get-all-user` receives a 401 response — no data is returned and no fallback UUID is used
  2. The Express and Socket.IO CORS configs reference the actual client origin(s); the wildcard `*` and the stale `localhost:3000` reference are removed
  3. Server logs contain no Supabase user objects (email, metadata) from authenticated requests
  4. When the Supabase access token expires mid-session, the next API call transparently refreshes the session and retries rather than leaving the user with a broken session
  5. The app does not redirect to sign-in before the initial auth session check completes on startup

**Plans**: TBD

### Phase 3: Messaging Reliability

**Goal**: Real-time messages arrive on screen, a single socket connection is maintained per session, messages go only to conversation participants, and conversation data is consistent under concurrent use
**Depends on**: Phase 2
**Requirements**: MSG-01, MSG-02, MSG-03, MSG-04, MSG-05, REL-04, REL-05, REL-06, REL-07
**Success Criteria** (what must be TRUE):

  1. A message sent from User A appears on User B's chat screen in real time without either user refreshing — the `setMessages`/`addMessage` mismatch is fixed
  2. Navigating between Home and Chat screens and back creates exactly one WebSocket connection per session; no accumulation of orphaned sockets occurs
  3. Closing or navigating away from the chat screen cleanly disconnects the socket event listeners without leaving dangling connections
  4. A message sent by User A is received only by User B — no other connected client receives the `newMessage` event; the global `io.emit` broadcast path is removed
  5. Two users opening a conversation simultaneously never produces duplicate Conversation documents; the message input is not cleared if the send API call fails

**Plans**: TBD
**UI hint**: yes

### Phase 4: Frontend Quality & Performance

**Goal**: The frontend has no broken imports or incorrect form logic, a render crash cannot take down the whole app, long conversations and large user lists load in pages, and the fixed paths are covered by automated regression tests
**Depends on**: Phase 3
**Requirements**: FE-01, FE-02, FE-03, FE-04, REL-02, PERF-01, PERF-02, PERF-03, TEST-02
**Success Criteria** (what must be TRUE):

  1. The sign-up form shows the name validation error when only the name field is invalid (not only when the email field also has an error); the bio field on the account screen initializes from the stored profile value, not blank
  2. A React error boundary is in place at the root layout — a render-time exception in any screen shows a recoverable error UI instead of crashing to a white screen
  3. Opening a long conversation loads only the most recent 50 messages; scrolling up fetches older messages in pages; the user directory loads in pages and not as one unbounded response
  4. MongoDB indexes exist on `supabaseId`, `Conversation.participants`, and message `senderId`/`receiverId` fields — queries on those fields use the index as confirmed by `explain()`
  5. Automated tests cover auth guard enforcement, real-time message delivery, atomic conversation creation, and the corrected frontend form and bio-init bugs; all tests pass in CI

**Plans**: TBD
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 3/3 | Complete    | 2026-05-21 |
| 2. Security & Auth | 0/TBD | Not started | - |
| 3. Messaging Reliability | 0/TBD | Not started | - |
| 4. Frontend Quality & Performance | 0/TBD | Not started | - |
