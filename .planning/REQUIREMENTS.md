# Requirements: CampusConnect — MVP Hardening

**Defined:** 2026-05-21
**Core Value:** Real-time messaging is instant and reliable.
**Milestone scope:** Harden the existing chat-app MVP — fix the defects logged in
`.planning/codebase/CONCERNS.md` and the anti-patterns in `ARCHITECTURE.md` before
any new product pillars (channels, confessions) are built.

## v1 Requirements

Requirements for the hardening milestone. Each maps to a roadmap phase.

### Security

- [ ] **SEC-01**: `DELETE /api/user` is protected by `isAuthenticated`, and the hardcoded fallback UUID is removed
- [ ] **SEC-02**: `GET /api/user/get-all-user` is protected by `isAuthenticated`
- [ ] **SEC-03**: Express CORS uses an explicit origin allowlist instead of wildcard `*` with credentials
- [ ] **SEC-04**: Socket.IO CORS origin matches the real client; the stale `localhost:3000` config is removed
- [ ] **SEC-05**: Auth middleware no longer logs the full Supabase user object
- [x] **SEC-06**: Supabase credentials and Google OAuth client IDs are read from env config, not hardcoded in source

### Messaging

- [ ] **MSG-01**: Incoming real-time messages render on the chat screen (the `setMessages`/`addMessage` mismatch is fixed)
- [ ] **MSG-02**: A single shared Socket.IO connection is used per session — no new socket per render
- [ ] **MSG-03**: Socket connections disconnect cleanly when a screen unmounts
- [ ] **MSG-04**: Messages are delivered only to conversation participants — the global `io.emit` broadcast path is removed
- [ ] **MSG-05**: Sending a message uses a single delivery path with no duplication
- [x] **MSG-06**: Socket `io` and `getRecieverSocketId` live in a neutral module, removing the circular import

### Reliability

- [ ] **REL-01**: Expired tokens are detected on a 401 response; the request retries after a Supabase session refresh
- [ ] **REL-02**: A React error boundary prevents render errors from crashing the whole app
- [ ] **REL-03**: App startup gates rendering until the auth session is resolved (no premature redirect)
- [ ] **REL-04**: Conversation creation is atomic — no duplicate conversation documents are created under a race
- [ ] **REL-05**: Message content is validated and length-limited before storage
- [ ] **REL-06**: The chat screen guards against missing or invalid `receiver` route params
- [ ] **REL-07**: A failed message send preserves the user's typed text

### Frontend

- [ ] **FE-01**: The broken `useAPI` default import in `useSignUp` is fixed
- [ ] **FE-02**: `useUsersAPI` no longer re-fetches on every render (dependency array added, or the dead hook removed)
- [ ] **FE-03**: The sign-up name field shows its validation error on name errors (the wrong `errors.email` condition is fixed)
- [ ] **FE-04**: The account screen bio field initializes from the fetched profile

### Backend

- [x] **BE-01**: `userSocketMap` is typed as `Record<string, string>`
- [x] **BE-02**: Dead code is removed — `loadEnv.ts`, the orphaned `messageSchema` declarations, and hardcoded test UUIDs
- [x] **BE-03**: `updateUser` is scoped to match its actual behavior (renamed to bio-only, or given an explicit field allowlist)

### Performance

- [ ] **PERF-01**: Conversation message history is paginated (server-side limit + client cursor)
- [ ] **PERF-02**: The user directory is paginated
- [ ] **PERF-03**: Database indexes exist on `supabaseId`, `Conversation.participants`, and message sender/receiver fields

### Config

- [x] **CFG-01**: API and socket base URLs are env-driven — no hardcoded localhost or device IP

### Testing

- [x] **TEST-01**: Test runners are set up for both the frontend and the backend
- [ ] **TEST-02**: Regression tests cover the hardened paths — auth guards, message delivery, conversation creation, and the fixed frontend bugs

## v2 Requirements

None — the full hardening scope is committed to v1. New product pillars
(channels, confessions, campus model, moderation) are tracked separately in
`.planning/PROJECT.md` under Active requirements.

## Out of Scope

Explicitly excluded from the hardening milestone. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Avatar upload | A new feature, not a defect. The account upload button stays inert until the feature is built. |
| Channel / Confession features | Future product pillars (see PROJECT.md Active), not part of hardening. |
| `updateUser` multi-field expansion | Update stays bio-only; full profile editing is a feature, not a fix. |
| Campus email (.edu) verification | Product decision deferred (see PROJECT.md Out of Scope). |

## Traceability

Which phase covers which requirement. Populated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| SEC-01 | Phase 2 | Pending |
| SEC-02 | Phase 2 | Pending |
| SEC-03 | Phase 2 | Pending |
| SEC-04 | Phase 2 | Pending |
| SEC-05 | Phase 2 | Pending |
| SEC-06 | Phase 1 | Complete |
| MSG-01 | Phase 3 | Pending |
| MSG-02 | Phase 3 | Pending |
| MSG-03 | Phase 3 | Pending |
| MSG-04 | Phase 3 | Pending |
| MSG-05 | Phase 3 | Pending |
| MSG-06 | Phase 1 | Complete |
| REL-01 | Phase 2 | Pending |
| REL-02 | Phase 4 | Pending |
| REL-03 | Phase 2 | Pending |
| REL-04 | Phase 3 | Pending |
| REL-05 | Phase 3 | Pending |
| REL-06 | Phase 3 | Pending |
| REL-07 | Phase 3 | Pending |
| FE-01 | Phase 4 | Pending |
| FE-02 | Phase 4 | Pending |
| FE-03 | Phase 4 | Pending |
| FE-04 | Phase 4 | Pending |
| BE-01 | Phase 1 | Complete |
| BE-02 | Phase 1 | Complete |
| BE-03 | Phase 1 | Complete |
| PERF-01 | Phase 4 | Pending |
| PERF-02 | Phase 4 | Pending |
| PERF-03 | Phase 4 | Pending |
| CFG-01 | Phase 1 | Complete |
| TEST-01 | Phase 1 | Complete |
| TEST-02 | Phase 4 | Pending |

**Coverage:**
- v1 requirements: 32 total
- Mapped to phases: 32 ✓
- Unmapped: 0 ✓

---
*Requirements defined: 2026-05-21*
*Last updated: 2026-05-21 after roadmap creation*
