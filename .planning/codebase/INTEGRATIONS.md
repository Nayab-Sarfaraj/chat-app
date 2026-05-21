# External Integrations

**Analysis Date:** 2026-05-21

## APIs & External Services

**Authentication:**
- Supabase Auth — Email/password sign-in and Google OAuth via ID token exchange
  - SDK/Client (frontend): `@supabase/supabase-js` ^2.57.4, initialized in `frontend/lib/supabase.ts`
  - SDK/Client (backend): `@supabase/supabase-js` ^2.56.1, initialized in `server/src/config/supabase.ts`
  - Frontend auth: `SUPABASE_URL` and `SUPABASE_ANON_KEY` hardcoded directly in `frontend/lib/supabase.ts` (not via env vars)
  - Backend auth: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_ROLE_KEY` loaded from `server/.env` via `server/src/config/env.ts`
  - Token verification: Bearer JWT extracted from `Authorization` header and verified via `supabase.auth.getUser(token)` in `server/src/middleware/auth.ts`
  - Admin user lookup: `supabase.auth.admin.getUserById(id)` used in `server/src/controller/message.controller.ts` to validate receiver before sending a message

**Google OAuth:**
- Google Sign-In (native) — Provides ID token fed into Supabase `signInWithIdToken`
  - SDK/Client: `@react-native-google-signin/google-signin` ^16.0.0
  - Implementation: `frontend/components/auth/SignInWithGoogle.tsx`
  - iOS URL Scheme: `com.googleusercontent.apps.1073968709743-a94in8dc355su2locj0fh5g006bs8sl5` (configured in `frontend/app.json`)
  - Web Client ID: `1073968709743-veggfbo1kfkd3iul62kcej6tub56inlc.apps.googleusercontent.com`
  - iOS Client ID: `1073968709743-a94in8dc355su2locj0fh5g006bs8sl5.apps.googleusercontent.com`
  - Plugin config: `frontend/app.json` → `plugins[@react-native-google-signin/google-signin]`

## Data Storage

**Databases:**
- MongoDB (primary data store — users, messages, conversations)
  - Connection: `DB_URL` env var (`server/.env`)
  - Client/ODM: Mongoose ^8.18.0
  - Connection logic: `server/src/config/db.ts` (called at startup in `server/src/server.ts`)
  - Models:
    - `server/src/models/user.model.ts` — User profile linked to Supabase UID via `supabaseId` field
    - `server/src/models/message.model.ts` — Individual chat messages (`senderId`, `receiverId`, `message`)
    - `server/src/models/conversation.model.ts` — Conversation thread grouping participants and message refs

- Supabase (auth-only; Supabase DB/storage not used)
  - Auth state is the source of truth for identity; MongoDB stores application profile data
  - `supabaseId` field in `User` model bridges Supabase identity to MongoDB records

**File Storage:**
- Not detected — user avatar field exists as a URL string in the User model but no upload service is wired up

**Caching:**
- Not detected

## Authentication & Identity

**Auth Provider:**
- Supabase Auth (primary)
  - Email + password: `supabase.auth.signInWithPassword()` (`frontend/app/(auth)/sign-in/index.tsx`)
  - Google OAuth: `supabase.auth.signInWithIdToken({ provider: 'google' })` after native Google Sign-In (`frontend/components/auth/SignInWithGoogle.tsx`)
  - Session persistence: Stored in `AsyncStorage` via `@react-native-async-storage/async-storage` 2.2.0, configured in `frontend/lib/supabase.ts`
  - Session management: `supabase.auth.onAuthStateChange` listener in `frontend/app/_layout.tsx`; redirects to `/sign-in` on `SIGNED_OUT` event
  - Token propagation: Zustand `useUserStore` holds `token` (`frontend/store/user.ts`); Axios interceptor attaches it as `Authorization: Bearer <token>` for all API calls (`frontend/lib/api.ts`)
  - Backend verification: `isAuthenticated` middleware in `server/src/middleware/auth.ts` verifies JWT via Supabase and attaches `req.user`

**User Registration Flow:**
- After Google/email sign-up in Supabase, `registerUser()` from `frontend/hooks/useSignUp.ts` posts to `POST /api/user/register` to create a MongoDB User record linked by `supabaseId`

## Real-Time Communication

**WebSocket Server:**
- Socket.IO ^4.8.1 (server-side)
  - Server setup: `server/src/server.ts` — mounts on the same `http.Server` as Express
  - CORS origin: hardcoded to `http://localhost:3000` in Socket.IO config (note: CORS mismatch with actual React Native client)
  - Events emitted by server: `recieve`, `get-online-user`, `user_joined`, `receive_message`, `newMessage`
  - Events received by server: `message`, `join-room`, `send_message`, `disconnect`
  - Online presence: In-memory `userSocketMap` object maps Supabase user IDs to socket IDs (not persistent, lost on server restart)
  - Targeted delivery: `getRecieverSocketId(receiverId)` helper exported from `server/src/server.ts`, used in `server/src/controller/message.controller.ts` to emit `newMessage` to a specific socket

**WebSocket Client:**
- Socket.IO client ^4.8.1 (frontend)
  - Client setup: `frontend/lib/socket.ts` — `useSocket` hook creates a new socket connection per call
  - Transport: WebSocket only (`transports: ["websocket"]`)
  - Server URL: hardcoded to `http://10.55.199.45:8080` (local network IP, not configurable)
  - Query param: passes `id` (Supabase user ID) on connect so server can register in `userSocketMap`

## Monitoring & Observability

**Error Tracking:**
- Not detected — no Sentry, Datadog, or similar service integrated

**Logs:**
- `console.log` / `console.error` used throughout both frontend and backend
- No structured logging library

## CI/CD & Deployment

**Hosting:**
- Not detected — no deployment config files (Dockerfile, Procfile, railway.toml, etc.) found

**CI Pipeline:**
- Not detected

## Environment Configuration

**Required server env vars (`server/.env`):**
- `PORT` — HTTP server port (defaults to 5000 if unset)
- `DB_URL` — MongoDB connection string
- `SUPABASE_URL` — Supabase project URL
- `SUPABASE_ANON_KEY` — Supabase anon public key
- `SUPABASE_ROLE_KEY` — Supabase service role key (used for admin operations)

**Frontend env vars:**
- None — Supabase project URL and anon key are hardcoded strings in `frontend/lib/supabase.ts`
- API base URL and socket URL are hardcoded in `frontend/lib/api.ts` and `frontend/lib/socket.ts`

**Secrets location:**
- Backend: `server/.env` (present, not committed per `.gitignore`)
- Frontend: credentials embedded in source (`frontend/lib/supabase.ts`, `frontend/components/auth/SignInWithGoogle.tsx`, `frontend/app.json`) — see CONCERNS

## Webhooks & Callbacks

**Incoming:**
- Not detected

**Outgoing:**
- Not detected

---

*Integration audit: 2026-05-21*
