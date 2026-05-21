<!-- refreshed: 2026-05-21 -->
# Architecture

**Analysis Date:** 2026-05-21

## System Overview

```text
┌──────────────────────────────────────────────────────────────────┐
│                    React Native / Expo Frontend                   │
│                      `frontend/app/`                             │
├─────────────────┬───────────────────┬────────────────────────────┤
│  Route Screens  │   Zustand Stores  │    Shared Components       │
│  `app/(tabs)/`  │  `store/user.ts`  │  `components/`             │
│  `app/(auth)/`  │  `store/message   │                            │
│  `app/chat/`    │  .ts`             │                            │
└────────┬────────┴────────┬──────────┴──────────────┬─────────────┘
         │                  │                          │
         ▼                  ▼                          ▼
┌──────────────────────────────────────────────────────────────────┐
│              Client Layer (lib/)                                  │
│  `frontend/lib/api.ts` (Axios + auth interceptor)                │
│  `frontend/lib/socket.ts` (Socket.IO client hook)                │
│  `frontend/lib/supabase.ts` (Supabase Auth client)               │
└────────┬─────────────────────────────────────────────────────────┘
         │  HTTP REST + WebSocket
         ▼
┌──────────────────────────────────────────────────────────────────┐
│                    Node / Express Backend                         │
│                      `server/src/`                               │
├─────────────────┬──────────────────┬────────────────────────────┤
│     Routes      │   Controllers    │      Middleware             │
│  `routes/`      │  `controller/`   │  `middleware/auth.ts`       │
│                 │                  │  `middleware/error.ts`      │
└────────┬────────┴─────────┬────────┴────────────────────────────┘
         │                  │
         ▼                  ▼
┌──────────────────────────────────────────────────────────────────┐
│              Data / Auth Layer                                    │
│  MongoDB via Mongoose (`config/db.ts`, `models/`)                │
│  Supabase Auth (`config/supabase.ts`)                            │
└──────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Root Layout | Auth session bootstrap, Supabase listener, route guard | `frontend/app/_layout.tsx` |
| Tab Layout | Bottom tab navigation shell (4 tabs) | `frontend/app/(tabs)/_layout.tsx` |
| Home Screen | Fetch user list, show online status via socket | `frontend/app/(tabs)/index.tsx` |
| Chat Screen | Real-time 1:1 chat, send/receive messages via socket | `frontend/app/chat/index.tsx` |
| Account Screen | View/edit profile and bio | `frontend/app/(tabs)/account/index.tsx` |
| Sign In Screen | Email/password auth via Supabase + Google OAuth | `frontend/app/(auth)/sign-in/index.tsx` |
| Sign Up Screen | Registration via Supabase + backend user sync | `frontend/app/(auth)/sign-up/index.tsx` |
| useUserStore | Global auth state: session, token, users list, profile | `frontend/store/user.ts` |
| useMessageStore | Conversation messages: fetch, send, append live messages | `frontend/store/message.ts` |
| api (Axios) | Axios instance with base URL + Bearer token interceptor | `frontend/lib/api.ts` |
| useSocket | Per-component Socket.IO connection factory hook | `frontend/lib/socket.ts` |
| supabase client | Supabase JS client with AsyncStorage session persistence | `frontend/lib/supabase.ts` |
| Express Server | HTTP + Socket.IO server, CORS, route mounting | `server/src/server.ts` |
| Server Entry | Port binding, env loading | `server/src/index.ts` |
| Route index | Mounts `/api/message` and `/api/user` router groups | `server/src/routes/index.ts` |
| MessageController | Send message (validate, persist, emit socket event) and get conversation | `server/src/controller/message.controller.ts` |
| UserController | Register, get, update, delete, list users | `server/src/controller/user.controller.ts` |
| isAuthenticated | Validates Supabase JWT from Authorization header | `server/src/middleware/auth.ts` |
| globalErrorHandler | Catches unhandled errors, returns 500 JSON | `server/src/middleware/error.ts` |
| User model | Mongoose schema: name, email, avatar, bio, supabaseId, status | `server/src/models/user.model.ts` |
| Message model | Mongoose schema: senderId, receiverId, message | `server/src/models/message.model.ts` |
| Conversation model | Mongoose schema: participants[], messages[] (refs) | `server/src/models/conversation.model.ts` |
| apiResponse helpers | `SuccessResponse` / `ErrorResponse` response shape factories | `server/src/utils/helpers/apiResponse.ts` |

## Pattern Overview

**Overall:** Dual-identity split persistence — Supabase handles authentication (JWT issuance, session management, Google OAuth), while MongoDB via Mongoose stores application data (users, messages, conversations). The backend acts as a pure API + socket relay server; the frontend drives all UI state through Zustand stores.

**Key Characteristics:**
- File-system routing via Expo Router (app directory convention)
- Zustand for global client state — no React Context or Redux
- Socket.IO provides real-time delivery; REST provides persistence (both run on the same HTTP server)
- Auth token flows: Supabase issues JWT → frontend stores it in Zustand → Axios interceptor attaches it → backend `isAuthenticated` verifies via Supabase Admin SDK

## Layers

**Screen Layer (Frontend):**
- Purpose: UI rendering and user interaction
- Location: `frontend/app/`
- Contains: Expo Router screen files (`index.tsx`, grouped routes)
- Depends on: Zustand stores, `lib/` clients, `components/`
- Used by: Expo Router navigation

**Component Layer (Frontend):**
- Purpose: Reusable UI building blocks
- Location: `frontend/components/`
- Contains: Presentational components (`Message.tsx`, `Users.tsx`, `ChatHeader.tsx`, `SafeScreen.tsx`, `HomeHeader.tsx`, `BioCard.tsx`)
- Depends on: `store/`, `lib/socket.ts`, `utils/`, types
- Used by: Screen files

**Store Layer (Frontend):**
- Purpose: Global reactive state management
- Location: `frontend/store/`
- Contains: `user.ts` (auth + user data), `message.ts` (conversation state)
- Depends on: `lib/api.ts`, `lib/supabase.ts`
- Used by: Screens, components

**Lib Layer (Frontend):**
- Purpose: External service clients and singleton utilities
- Location: `frontend/lib/`
- Contains: `api.ts` (Axios), `socket.ts` (Socket.IO hook), `supabase.ts` (Supabase client)
- Depends on: `store/user.ts` (for token read in interceptor)
- Used by: Stores, hooks, screen files

**Hooks Layer (Frontend):**
- Purpose: Encapsulated async operations not yet moved to stores
- Location: `frontend/hooks/`
- Contains: `useSignUp.ts`, `useMessageAPI.ts` (stub), `useUsers.ts` (legacy, superseded by store)
- Depends on: `lib/api.ts`
- Used by: Screen files

**Route Layer (Backend):**
- Purpose: URL-to-controller mapping with middleware application
- Location: `server/src/routes/`
- Contains: `index.ts` (root router), `message.routes.ts`, `user.routes.ts`
- Depends on: Controllers, `middleware/auth.ts`
- Used by: Express app in `server.ts`

**Controller Layer (Backend):**
- Purpose: Business logic — validate input, query DB, emit socket events, return responses
- Location: `server/src/controller/`
- Contains: `message.controller.ts`, `user.controller.ts`
- Depends on: Models, `config/supabase.ts`, `utils/helpers/apiResponse.ts`, `server.ts` (for `io` and `getRecieverSocketId`)
- Used by: Route handlers

**Model Layer (Backend):**
- Purpose: Mongoose schemas and TypeScript interfaces for MongoDB collections
- Location: `server/src/models/`
- Contains: `user.model.ts`, `message.model.ts`, `conversation.model.ts`
- Depends on: Mongoose
- Used by: Controllers

**Config Layer (Backend):**
- Purpose: External service initialization and env variable access
- Location: `server/src/config/`
- Contains: `db.ts` (MongoDB connect), `env.ts` (typed env object), `supabase.ts` (admin client)
- Depends on: `dotenv`, Mongoose, `@supabase/supabase-js`
- Used by: `server.ts`, controllers, middleware

## Data Flow

### Send Message (REST + Socket)

1. User taps Send in `frontend/app/chat/index.tsx`
2. `handleSendMessage` calls `socket.emit("message", ...)` for broadcast AND `useMessageStore.sendMessage(receiverId, message)`
3. `sendMessage` in `frontend/store/message.ts` calls `api.post("/message/send/:id")` (`frontend/lib/api.ts`)
4. Axios interceptor attaches Bearer token from `useUserStore.getState().token`
5. Request hits `POST /api/message/send/:id` → `isAuthenticated` middleware (`server/src/middleware/auth.ts`) validates JWT via Supabase Admin SDK
6. `sendMessage` controller (`server/src/controller/message.controller.ts`) validates body, finds/creates Conversation, creates Message, saves both
7. Controller calls `getRecieverSocketId(receiverId)` and emits `newMessage` to receiver's socket via `io.to(socketId).emit(...)`
8. Frontend receiver's socket listener `socket.on("newMessage", ...)` in `ChatScreen` calls `setMessages(data)` to append to store
9. HTTP response returns new message; sender store appends via `set({ messages: [...messages, data.data] })`

### Auth Flow

1. User signs in via `frontend/app/(auth)/sign-in/index.tsx` calling `supabase.auth.signInWithPassword()`
2. Supabase returns session with `access_token`
3. `onAuthStateChange` listener in `frontend/app/_layout.tsx` fires; calls `setUserAndSession(token, user)` on `useUserStore`
4. Token stored in Zustand; all subsequent API calls via `frontend/lib/api.ts` include `Authorization: Bearer <token>`

### Fetch Conversation History

1. `ChatScreen` mounts, calls `fetchConversation(receiverId)` from `useMessageStore`
2. `GET /api/message/:id` → auth middleware → `getMessages` controller
3. Controller queries `Conversation.findOne({ participants: { $all: [senderId, receiverId] } }).populate("messages")`
4. Returns populated message array; store sets `messages` state

**State Management:**
- Zustand stores are module-level singletons (`create<T>()`); state is accessed outside React via `.getState()` (used in `frontend/lib/api.ts` interceptor)
- No React Context is used anywhere in the frontend

## Key Abstractions

**apiResponse Helpers:**
- Purpose: Uniform JSON envelope for all API responses
- Examples: `server/src/utils/helpers/apiResponse.ts`
- Pattern: `SuccessResponse(res, statusCode, { data, message })` / `ErrorResponse(res, statusCode, { error, message })` — always returns `{ success, message, data, error }`

**Zustand Store:**
- Purpose: Single source of truth for user auth state and message conversation state
- Examples: `frontend/store/user.ts`, `frontend/store/message.ts`
- Pattern: `create<StoreType>((set, get) => ({ ...state, ...actions }))` — actions are async functions that call `api.*` and then `set()`

**isAuthenticated Middleware:**
- Purpose: Gate all protected routes behind Supabase JWT verification
- Examples: `server/src/middleware/auth.ts`
- Pattern: Extracts Bearer token from `Authorization` header, calls `supabase.auth.getUser(token)`, attaches `data.user` to `req.user`

**useSocket Hook:**
- Purpose: Provide a Socket.IO connection per-component with user identity from store
- Examples: `frontend/lib/socket.ts`
- Pattern: Reads `user.id` from `useUserStore`, passes as query param to Socket.IO; returns `socket` instance. Note: creates a new socket on every render — this is a known concern.

## Entry Points

**Frontend Entry:**
- Location: `frontend/app/_layout.tsx`
- Triggers: Expo Router resolves to root layout on app start
- Responsibilities: Bootstraps Supabase session, registers auth state change listener, renders Stack navigator wrapped in `SafeScreen`

**Backend Entry:**
- Location: `server/src/index.ts`
- Triggers: `node ./dist/index.js` or `tsx --watch src/index.ts`
- Responsibilities: Loads env, imports `server` (which runs `connectToDB()` at module level as a top-level await), starts HTTP listener on `PORT`

**Backend Server Module:**
- Location: `server/src/server.ts`
- Triggers: Imported by `index.ts`
- Responsibilities: Creates Express app, connects to MongoDB (top-level `await connectToDB()`), mounts middleware and routes, creates `http.Server`, instantiates Socket.IO with user-socket map management

## Architectural Constraints

- **Threading:** Node.js single-threaded event loop. No worker threads. Socket.IO and Express share one HTTP server instance (`server/src/server.ts`).
- **Global state (backend):** `userSocketMap` is a plain module-level object (`{}`) in `server/src/server.ts`. Not typed. Not persisted across restarts. Works only in single-process deployments.
- **Global state (frontend):** Zustand stores are module singletons. `useUserStore.getState()` is called outside React in `frontend/lib/api.ts` — this is intentional and works correctly with Zustand.
- **Top-level await:** `server/src/server.ts` uses top-level `await connectToDB()`, requiring `"type": "module"` in `server/package.json` and `"module": "nodenext"` in `tsconfig.json`.
- **Socket reconnect:** `useSocket` in `frontend/lib/socket.ts` creates a new socket instance on every call (no memoization), causing multiple open connections when components re-render.
- **Hardcoded URLs:** Backend URL is hardcoded to `http://localhost:8080/api` in `frontend/lib/api.ts` and socket URL to `http://10.55.199.45:8080` in `frontend/lib/socket.ts`. No env variable abstraction on the frontend.

## Anti-Patterns

### Socket Created on Every Render

**What happens:** `useSocket` in `frontend/lib/socket.ts` calls `io(...)` and returns a new socket instance every time it's called. Components call `useSocket()` directly (e.g., `ChatScreen`, `ChatHeader`, `Home index`), creating multiple parallel connections.

**Why it's wrong:** Each call opens a new WebSocket connection. State between sockets is not shared. Event listeners accumulate and fire duplicates.

**Do this instead:** Create the socket once at app startup or memoize with `useRef`/`useMemo`. Alternatively, manage the socket inside Zustand store (e.g., `store/message.ts`) so it is a singleton. Reference pattern: wrap in `useMemo` keyed on `user?.id` or lift to a React Context provider at `frontend/app/_layout.tsx`.

### Dual Message Emit on Send

**What happens:** `ChatScreen.handleSendMessage` emits `socket.emit("message", ...)` (broadcast to all) AND calls `sendMessage` (REST persist + targeted `io.to(socketId).emit("newMessage", ...)`). The global `socket.on("recieve", data)` listener in `server/src/server.ts` broadcasts to everyone, not just the conversation participants.

**Why it's wrong:** Message duplication risk; global "recieve" event sends messages to all connected clients, not just the intended recipient.

**Do this instead:** Remove the redundant `socket.emit("message")` in `ChatScreen`. Rely solely on the targeted `io.to(recieverSocketId).emit("newMessage", ...)` path in `server/src/controller/message.controller.ts`, which already handles real-time delivery correctly.

### Controller Imports from server.ts (Circular Risk)

**What happens:** `server/src/controller/message.controller.ts` imports `getRecieverSocketId` and `io` directly from `server/src/server.ts`. The server file also imports routes, which import controllers — creating a circular dependency chain.

**Why it's wrong:** In ESM (Node's `"type": "module"`), circular imports can produce `undefined` values at import time if the export hasn't been evaluated yet. This makes the socket emit fragile.

**Do this instead:** Extract `io`, `userSocketMap`, and `getRecieverSocketId` into a separate `server/src/config/socket.ts` module. Both `server.ts` and `message.controller.ts` import from that neutral module, breaking the cycle.

## Error Handling

**Strategy:** Try/catch in every controller; caught errors are passed to `next(error)`. Express catches them via the global error handler middleware registered in `server.ts`.

**Patterns:**
- Controllers: `try { ... } catch (error) { next(error) }` — see `server/src/controller/message.controller.ts` and `server/src/controller/user.controller.ts`
- Global handler: `server/src/middleware/error.ts` — always returns `500` with `error.message`; no distinction between operational and programmer errors
- Input validation: `node-input-validator` (`Validator`) used in controllers before DB operations; returns `422 UNPROCESSABLE_ENTITY` on failure via `ErrorResponse`
- Frontend: Zustand actions catch errors and call `set({ error: error.message })`; critical errors also call `Alert.alert()`

## Cross-Cutting Concerns

**Logging:** `console.log` and `console.error` throughout — no structured logger. Backend logs socket events, DB connection status, and request data inline in controllers and `server.ts`.

**Validation:** Backend uses `node-input-validator` in controllers. Frontend uses `zod` schemas via `react-hook-form` with `zodResolver` for form validation in auth screens. Types are defined in `frontend/types/`.

**Authentication:** Supabase handles session issuance and verification. Frontend: `frontend/lib/supabase.ts` client with `AsyncStorage` persistence. Backend: `server/src/middleware/auth.ts` verifies JWT via `supabase.auth.getUser(token)` using service role key (`SUPABASE_ROLE_KEY`).

---

*Architecture analysis: 2026-05-21*
