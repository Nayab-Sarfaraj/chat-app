# CampusConnect

> Working name — see Key Decisions. The repo is generically named `chat-app`.

## What This Is

CampusConnect is a campus social app for students that combines three ways to
connect: private 1:1 direct messages, topic-based channels, and an anonymous
confessions feed. Its signature mechanic is a per-message anonymity toggle in
channels — a student can post one message anonymously, flip the toggle off, and
post the next message as their real identity. It is multi-campus: students pick
their school on join and see channels and confessions scoped to that campus.

## Core Value

Real-time messaging is instant and reliable — messages always arrive, fast,
with no duplicates and none lost. If everything else fails, this must work.

## Requirements

### Validated

<!-- Existing MVP capabilities inferred from the codebase map (.planning/codebase/).
Built and committed ("mvp done"), but several have known defects logged in
Context — treat these as "built, not yet hardened". -->

- ✓ Email/password authentication via Supabase — existing
- ✓ Google OAuth sign-in — existing
- ✓ 1:1 direct messaging with Socket.IO real-time delivery + MongoDB persistence — existing
- ✓ Conversation history loads when opening a chat — existing
- ✓ User directory with online/offline presence — existing
- ✓ User profile with editable bio — existing

### Active

<!-- The product vision. Hypotheses until shipped. Feature scoping — which of
these land in v1 — is deferred: the user will select, then requirements +
roadmap get generated. -->

**Channels**

- [ ] Official channels (departments, clubs) exist per campus
- [ ] Students can create their own channels
- [ ] Students can browse and join channels
- [ ] Channel messages post and deliver in real time
- [ ] Per-message anonymity toggle — send a channel message anonymously or as real identity

**Confessions**

- [ ] Campus-wide confessions feed — posts always anonymous
- [ ] Students can post a confession
- [ ] Students can view the confessions feed for their campus

**Campus model**

- [ ] Students pick a school on join — multi-campus, open (no email verification)
- [ ] Channels and confessions are scoped to the student's campus

**Moderation**

- [ ] Students can report a confession or channel message
- [ ] Reported content enters a moderation queue
- [ ] Admins can review the queue and remove content
- [ ] Server tracks the real author of anonymous posts so repeat offenders can be banned

**MVP hardening**

- [ ] Fix the defects logged in the codebase map (broken real-time receive,
  socket-per-render, unauthenticated routes, missing pagination, no tests)
  before layering new pillars on top
  - ✓ Phase 1 (Foundation) complete — env-driven config, secrets out of
    source, socket module extracted (circular import broken), dead code
    removed, test runners installed. Phases 2-4 (security, messaging,
    quality) still pending.

### Out of Scope

- Anonymous direct messages — DMs stay real-identity; anonymity is for channels
  (toggle) and confessions (always) only
- Campus email (.edu) verification — open join for now; revisit if abuse demands it
- Feature-level v1 scoping — deferred; the user will select which Active
  requirements ship first

## Context

**Existing codebase (brownfield MVP):**

- React Native / Expo frontend (`frontend/`) + Node / Express + Socket.IO backend (`server/`)
- Dual-identity split: Supabase handles auth (JWT, Google OAuth, sessions);
  MongoDB via Mongoose stores app data (users, messages, conversations)
- Zustand for frontend state; Expo Router file-based routing
- Full architecture in `.planning/codebase/ARCHITECTURE.md`; stack in `.planning/codebase/STACK.md`
- The app already has empty `Channel` and `Confession` tab stubs — the new
  pillars build directly into those

**Known issues to address (from `.planning/codebase/CONCERNS.md`):**

- Real-time message receive is broken — `chat/index.tsx` calls `setMessages`,
  which does not exist on the store (only `addMessage` does)
- `useSocket` creates a new Socket.IO connection on every render — no
  memoization, multiple parallel connections accumulate
- `DELETE /api/user` and `GET /api/user/get-all-user` have no auth guard
- No pagination on messages or the user list
- No tests anywhere in the codebase
- No token refresh — API calls 401 silently after the Supabase token expires
- ~20 bugs/concerns total documented in the codebase map

**Why this product:** Students want both unfiltered expression and accountable
community. Confessions give a safe anonymous outlet; channels let people choose
per message whether to own their words; DMs keep private conversation real.

## Constraints

- **Tech stack**: React Native/Expo + Node/Express/Socket.IO + MongoDB + Supabase
  — fixed; building on the existing MVP, not a rewrite
- **Architecture**: New pillars extend the existing dual-identity pattern —
  Supabase for auth, MongoDB for application data
- **Real-time**: Socket.IO is already in place but wired for 1:1 only; channels
  need room-based broadcast
- **Anonymity**: The server must store the real author of every anonymous post
  (for moderation and banning) while never exposing it to any client
- **Security**: New routes must carry the `isAuthenticated` middleware — the MVP
  has unauthenticated routes that must not be repeated

## Key Decisions

<!-- Decisions that constrain future work. Add throughout the project lifecycle. -->

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Project working name: "CampusConnect" | Repo is generically named `chat-app`; needs a product name — rename freely | — Pending |
| Multi-campus, open join (no .edu verification) | Lower friction to grow; verification can be added later if abuse demands | — Pending |
| Per-message anonymity toggle in channels | Signature mechanic — accountability chosen per message, not per account | — Pending |
| Confessions always anonymous; DMs always real identity | Each surface has a fixed identity model; only channels are mixed | — Pending |
| Channels: official (admin-created) + student-created | Official channels seed structure; user-created channels drive organic growth | — Pending |
| Report → moderation queue; server tracks real author of anon posts | Anonymous posting needs an abuse backstop; ban repeat offenders without exposing identity | — Pending |
| Build on the existing MVP rather than rewrite | MVP auth + DM messaging already work; harden and extend them | — Pending |
| Supabase anon key left in git history at Phase 1 close | User accepted residual risk (anon key, RLS-gated); rotation tracked in `01-HUMAN-UAT.md` | ⚠️ Revisit |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-05-21 after Phase 1 (Foundation) completion*
