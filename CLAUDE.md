<!-- GSD:project-start source:PROJECT.md -->
## Project

**CampusConnect**

CampusConnect is a campus social app for students that combines three ways to
connect: private 1:1 direct messages, topic-based channels, and an anonymous
confessions feed. Its signature mechanic is a per-message anonymity toggle in
channels — a student can post one message anonymously, flip the toggle off, and
post the next message as their real identity. It is multi-campus: students pick
their school on join and see channels and confessions scoped to that campus.

**Core Value:** Real-time messaging is instant and reliable — messages always arrive, fast,
with no duplicates and none lost. If everything else fails, this must work.

### Constraints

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
<!-- GSD:project-end -->

<!-- GSD:stack-start source:codebase/STACK.md -->
## Technology Stack

## Languages
- TypeScript ~5.9.2 - Used across both frontend (`frontend/`) and backend (`server/src/`)
- TSX (TypeScript + JSX) - React Native UI components in `frontend/app/` and `frontend/components/`
## Runtime
- Node.js (server targets Node 22 via `@tsconfig/node22`) — `server/`
- React Native (Hermes engine via Expo) — `frontend/`
- npm (both workspaces have `package-lock.json`)
- Lockfiles: Present in `frontend/package-lock.json` and `server/package-lock.json`
## Frameworks
- Expo ~54.0.6 — React Native build toolchain and SDK (`frontend/`)
- React Native 0.81.4 — Mobile UI framework (`frontend/`)
- React 19.1.0 — UI library (`frontend/`)
- Expo Router ~6.0.3 — File-based routing (`frontend/app/`, entry: `expo-router/entry`)
- Express ^5.1.0 — HTTP server (`server/src/server.ts`)
- Socket.IO ^4.8.1 — Real-time WebSocket server (`server/src/server.ts`)
- Not detected — no test framework found in either `frontend/` or `server/`
- tsx ^4.20.5 — TypeScript execution for development (`server/` dev server: `tsx --watch src/index.ts`)
- tsc — TypeScript compiler for production build (`server/src/` → `server/dist/`)
- Expo CLI — Dev bundler and simulator launcher for frontend
## Key Dependencies
- `@supabase/supabase-js` ^2.57.4 — Auth client, session management (`frontend/lib/supabase.ts`)
- `zustand` ^5.0.8 — Global state management (`frontend/store/user.ts`, `frontend/store/message.ts`)
- `socket.io-client` ^4.8.1 — Real-time messaging client (`frontend/lib/socket.ts`)
- `axios` ^1.12.1 — HTTP client with interceptors (`frontend/lib/api.ts`)
- `react-hook-form` ^7.62.0 — Form state management (`frontend/app/(auth)/sign-in/index.tsx`, `frontend/app/(auth)/sign-up/index.tsx`)
- `zod` ^4.1.8 — Schema validation for form inputs (`frontend/types/auth/index.ts`)
- `@hookform/resolvers` ^5.2.1 — Connects zod to react-hook-form
- `@react-native-google-signin/google-signin` ^16.0.0 — Google OAuth native module (`frontend/components/auth/SignInWithGoogle.tsx`)
- `@react-native-async-storage/async-storage` 2.2.0 — Supabase session persistence on device
- `expo-router` ~6.0.3 — File-based navigation
- `react-native-reanimated` ~4.1.0 — Animations
- `lottie-react-native` ~7.3.1 — Lottie animation support
- `dayjs` ^1.11.18 — Date formatting (`frontend/utils/formatDate.ts`)
- `@supabase/supabase-js` ^2.56.1 — JWT auth verification + admin user lookup (`server/src/config/supabase.ts`, `server/src/middleware/auth.ts`)
- `mongoose` ^8.18.0 — MongoDB ODM, all data models (`server/src/models/`)
- `socket.io` ^4.8.1 — Real-time events server (`server/src/server.ts`)
- `cors` ^2.8.5 — CORS middleware (`server/src/server.ts`)
- `dotenv` ^17.2.1 — Environment variable loading (`server/src/config/env.ts`)
- `http-status` ^2.1.0 — HTTP status code constants (`server/src/controller/`)
- `node-input-validator` ^4.5.1 — Request body validation (`server/src/controller/user.controller.ts`, `server/src/controller/message.controller.ts`)
## Configuration
- No `.env` file detected — Supabase URL and anon key are hardcoded in `frontend/lib/supabase.ts`
- API base URL hardcoded to `http://localhost:8080/api` in `frontend/lib/api.ts`
- Socket server URL hardcoded to `http://10.55.199.45:8080` in `frontend/lib/socket.ts`
- Google OAuth client IDs configured in `frontend/app.json` and `frontend/components/auth/SignInWithGoogle.tsx`
- TypeScript paths alias: `@/*` → `./*` (`frontend/tsconfig.json`)
- `.env` file present at `server/.env` — contains `PORT`, `DB_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_ROLE_KEY`
- Env vars loaded via `dotenv` and exported through `server/src/config/env.ts`
- TypeScript: strict mode, `nodenext` modules, `esnext` target, `verbatimModuleSyntax` (`server/tsconfig.json`)
- ESM (`"type": "module"` in `server/package.json`)
- Frontend: `expo start`, `expo run:ios`, `expo run:android` — managed workflow
- Backend: `tsc --build` → outputs to `server/dist/`, run with `node ./dist/index.js`
- Backend dev: `tsx --watch src/index.ts`
- Frontend lint: `expo lint` (ESLint with `eslint-config-expo`)
- Backend lint/format: `eslint` + `prettier` configured
## Platform Requirements
- Node.js 22 (server)
- Xcode (iOS simulator) / Android Studio (Android emulator) for frontend
- MongoDB instance accessible via `DB_URL`
- Supabase project with anon key and service role key
- Server: Any Node.js 22+ environment; compiles to `server/dist/`
- Frontend: Expo-managed iOS/Android builds; also supports web via `expo start --web` with static output
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

## Naming Patterns
- React Native screen files: PascalCase named function exported as default — `SignInScreen`, `ChatScreen`, `Account`
- Component files: PascalCase filename matching the export — `Message.tsx`, `ChatHeader.tsx`, `SafeScreen.tsx`
- Hook files: camelCase starting with `use` — `useSignUp.ts`, `useMessageAPI.ts`, `useUsers.ts`
- Store files: camelCase noun — `user.ts`, `message.ts` (in `frontend/store/`)
- Server controller files: `<noun>.controller.ts` — `user.controller.ts`, `message.controller.ts`
- Server model files: `<noun>.model.ts` — `user.model.ts`, `message.model.ts`
- Server route files: `<noun>.routes.ts` — `user.routes.ts`, `message.routes.ts`
- Utility files: camelCase — `formatDate.ts`, `apiResponse.ts`
- React components: PascalCase — `const ChatScreen = () => {}`
- Handler functions: `handle` prefix + PascalCase action — `handleSendMessage`, `handleEdit`
- Navigation functions: `navigateTo` prefix — `navigateToChat`
- Async operations in stores: camelCase verb phrases — `fetchUsers`, `fetchProfile`, `editBio`, `sendMessage`
- Custom hook factories: camelCase `use` prefix — `useSocket`, `useMessageAPI`
- Controller exports: camelCase verb phrases — `register`, `deleteUser`, `updateUser`, `getAllUser`, `getMe`
- Middleware exports: camelCase verb phrases — `isAuthenticated`
- Utility exports: PascalCase for response helpers — `SuccessResponse`, `ErrorResponse`
- camelCase throughout both projects
- Boolean state: descriptive adjective — `isEditing`, `isOnline`, `isUser`
- Loading state: `loading`, `usersLoading`, `profileLoading` (noun prefix for domain-specific loading)
- Error state: `error` (string | null pattern)
- Interfaces: `I` prefix for prop shapes and complex objects — `IMessage`, `IMessageStore`, `IUsesComponentProps`
- Component prop interfaces: `I<ComponentName>Props` — `IUsesComponentProps`
- Zod schema types: camelCase + `FormSchema`/`FormType` suffix — `signInFormSchema`, `signInFormType`
- Zustand store types: `<Noun>Store` suffix — `UserStore`, `IMessageStore`
- Backend DTO interfaces: `<Noun>FromBackend` — `UserFromBackend`
- Model interfaces: `I<ModelName>` and `I<ModelName>Document` for Mongoose — `IUser`, `IMessages`, `IMessageDocument`
- Enums: SCREAMING_SNAKE_CASE values — `STATUS.ACTIVE`, `STATUS.DELETED`
- Response type: `APIResponseType`
- Server uses `enum` keyword with SCREAMING_SNAKE_CASE values — `enum STATUS { ACTIVE = "ACTIVE", DELETED = "DELETED" }`
## Code Style
- Tool: Prettier — `prettier --write .` configured in `server/package.json`
- Config file: not present (uses Prettier defaults)
- Commands: `npm run format`, `npm run format:check`
- No Prettier config present; ESLint only
- Tool: `eslint-config-expo` via `frontend/eslint.config.js`
- Tool: ESLint — `npm run lint`, `npm run lint:fix`
- Config: not a dedicated config file found (uses package.json scripts)
- Tool: ESLint with Expo preset — `expo lint`
- Config: `frontend/eslint.config.js` (flat config format, `eslint-config-expo/flat`)
- Ignores: `dist/*`
- Both projects use `strict: true`
- Server: `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, `verbatimModuleSyntax: true`
- Frontend: extends `expo/tsconfig.base`, path alias `@/*` maps to root
- Server: `module: "nodenext"`, uses `.js` extensions on imports (`import ... from "./config/db.js"`)
## Import Organization
- `@/*` resolves to the `frontend/` root (configured in `frontend/tsconfig.json`)
- All internal imports use `@/` prefix — never relative paths across directories
- Always use `.js` file extension on relative imports (required by `"module": "nodenext"`)
## Error Handling
- Located at `server/src/middleware/error.ts`
- Catches all unhandled errors passed via `next(error)`
- Returns `500 INTERNAL_SERVER_ERROR` with `error.message`
- All store catch blocks check `if (error instanceof Error)` before accessing `.message`
- Hook catch blocks (e.g. `useSignUp.ts`) use `console.log(error.message)` without the guard (inconsistent)
- No centralized error interceptor on axios — errors surface as caught exceptions
- Successful responses always unwrapped via `const { data } = await api.get(...)`, then `data.data` for payload
## API Response Shape
## Logging
- `console.log(...)` used liberally in controllers and socket handlers (debug-level noise left in production code)
- `console.log("SUCCESSFULLY CONNECTED TO DB")` on startup — `server/src/config/db.ts`
- No log levels enforced; `console.error` not used in server code
- `console.log(...)` used in store actions for debugging — `fetchUsers`, `fetchProfile`, etc.
- `console.error(...)` used in hooks like `useUsers.ts` and store fetch actions for caught errors
- `console.log` left in submit handlers (e.g. `onSubmit` in sign-in screen)
## Form Validation
- Zod schemas live in `frontend/types/auth/index.ts`
- Types are inferred from schemas with `z.infer<typeof schema>`
- Field errors displayed inline via `{errors.email && <Text>{errors.email.message}</Text>}`
- Root-level errors (server errors) set via `setError("root", { message: ... })`
- Inline inside controller functions (not abstracted to middleware)
- Validation rules are string-format: `"required|email"`, `"required|string"`
## Styling
- All components define styles via `StyleSheet.create({})` at the bottom of the file
- Inline style merging with arrays: `style={[styles.base, condition ? styles.variant : styles.other]}`
- Hardcoded hex color values throughout — no shared theme/token file exists
- Common color values: `#3B82F6` (blue), `#FFFFFF` (white), `#000000` (black), `#4F46E5` (indigo)
## Zustand Store Pattern
- Store state accessed via selector: `useUserStore((state) => state.fetchUserAndSession)`
- Outside React components (e.g. axios interceptor): `useUserStore.getState().token`
## Comments
- Inline comments explaining non-obvious logic: `// square corner like chat bubbles`
- Commented-out code left in files (see `server/src/server.ts`, `frontend/lib/socket.ts`)
- JSDoc/TSDoc: not used anywhere in this codebase
- Single-line `//` comments only
- No block comments except TSConfig file
## Function Design
- React components: single props destructured object
- Controllers: always `(req, res, next)` — never omit `next`
- Zustand actions: typed parameters matching the store interface
- Controllers always use `return SuccessResponse(...)` or `return ErrorResponse(...)` to terminate early
- React components return JSX; guard clauses (`if (!sender) return <ActivityIndicator />`) used before main render
## Module Design
- Server controllers: named exports only — `export const register = ...`
- Middleware: default export — `export default globalErrorHandler`
- Frontend components: default export — `export default ChatScreen`
- Frontend stores: named export of the Zustand hook — `export const useUserStore = create(...)`
- Frontend types: named exports for interfaces and schemas, default export avoided for types
- `frontend/types/index.ts`, `frontend/types/auth/index.ts`, `frontend/types/user/index.ts` — each subdirectory has an `index.ts` that re-exports from the directory
- `server/src/routes/index.ts` — aggregates all routers into one `api` router
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

## System Overview
```text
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
- File-system routing via Expo Router (app directory convention)
- Zustand for global client state — no React Context or Redux
- Socket.IO provides real-time delivery; REST provides persistence (both run on the same HTTP server)
- Auth token flows: Supabase issues JWT → frontend stores it in Zustand → Axios interceptor attaches it → backend `isAuthenticated` verifies via Supabase Admin SDK
## Layers
- Purpose: UI rendering and user interaction
- Location: `frontend/app/`
- Contains: Expo Router screen files (`index.tsx`, grouped routes)
- Depends on: Zustand stores, `lib/` clients, `components/`
- Used by: Expo Router navigation
- Purpose: Reusable UI building blocks
- Location: `frontend/components/`
- Contains: Presentational components (`Message.tsx`, `Users.tsx`, `ChatHeader.tsx`, `SafeScreen.tsx`, `HomeHeader.tsx`, `BioCard.tsx`)
- Depends on: `store/`, `lib/socket.ts`, `utils/`, types
- Used by: Screen files
- Purpose: Global reactive state management
- Location: `frontend/store/`
- Contains: `user.ts` (auth + user data), `message.ts` (conversation state)
- Depends on: `lib/api.ts`, `lib/supabase.ts`
- Used by: Screens, components
- Purpose: External service clients and singleton utilities
- Location: `frontend/lib/`
- Contains: `api.ts` (Axios), `socket.ts` (Socket.IO hook), `supabase.ts` (Supabase client)
- Depends on: `store/user.ts` (for token read in interceptor)
- Used by: Stores, hooks, screen files
- Purpose: Encapsulated async operations not yet moved to stores
- Location: `frontend/hooks/`
- Contains: `useSignUp.ts`, `useMessageAPI.ts` (stub), `useUsers.ts` (legacy, superseded by store)
- Depends on: `lib/api.ts`
- Used by: Screen files
- Purpose: URL-to-controller mapping with middleware application
- Location: `server/src/routes/`
- Contains: `index.ts` (root router), `message.routes.ts`, `user.routes.ts`
- Depends on: Controllers, `middleware/auth.ts`
- Used by: Express app in `server.ts`
- Purpose: Business logic — validate input, query DB, emit socket events, return responses
- Location: `server/src/controller/`
- Contains: `message.controller.ts`, `user.controller.ts`
- Depends on: Models, `config/supabase.ts`, `utils/helpers/apiResponse.ts`, `server.ts` (for `io` and `getRecieverSocketId`)
- Used by: Route handlers
- Purpose: Mongoose schemas and TypeScript interfaces for MongoDB collections
- Location: `server/src/models/`
- Contains: `user.model.ts`, `message.model.ts`, `conversation.model.ts`
- Depends on: Mongoose
- Used by: Controllers
- Purpose: External service initialization and env variable access
- Location: `server/src/config/`
- Contains: `db.ts` (MongoDB connect), `env.ts` (typed env object), `supabase.ts` (admin client)
- Depends on: `dotenv`, Mongoose, `@supabase/supabase-js`
- Used by: `server.ts`, controllers, middleware
## Data Flow
### Send Message (REST + Socket)
### Auth Flow
### Fetch Conversation History
- Zustand stores are module-level singletons (`create<T>()`); state is accessed outside React via `.getState()` (used in `frontend/lib/api.ts` interceptor)
- No React Context is used anywhere in the frontend
## Key Abstractions
- Purpose: Uniform JSON envelope for all API responses
- Examples: `server/src/utils/helpers/apiResponse.ts`
- Pattern: `SuccessResponse(res, statusCode, { data, message })` / `ErrorResponse(res, statusCode, { error, message })` — always returns `{ success, message, data, error }`
- Purpose: Single source of truth for user auth state and message conversation state
- Examples: `frontend/store/user.ts`, `frontend/store/message.ts`
- Pattern: `create<StoreType>((set, get) => ({ ...state, ...actions }))` — actions are async functions that call `api.*` and then `set()`
- Purpose: Gate all protected routes behind Supabase JWT verification
- Examples: `server/src/middleware/auth.ts`
- Pattern: Extracts Bearer token from `Authorization` header, calls `supabase.auth.getUser(token)`, attaches `data.user` to `req.user`
- Purpose: Provide a Socket.IO connection per-component with user identity from store
- Examples: `frontend/lib/socket.ts`
- Pattern: Reads `user.id` from `useUserStore`, passes as query param to Socket.IO; returns `socket` instance. Note: creates a new socket on every render — this is a known concern.
## Entry Points
- Location: `frontend/app/_layout.tsx`
- Triggers: Expo Router resolves to root layout on app start
- Responsibilities: Bootstraps Supabase session, registers auth state change listener, renders Stack navigator wrapped in `SafeScreen`
- Location: `server/src/index.ts`
- Triggers: `node ./dist/index.js` or `tsx --watch src/index.ts`
- Responsibilities: Loads env, imports `server` (which runs `connectToDB()` at module level as a top-level await), starts HTTP listener on `PORT`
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
### Dual Message Emit on Send
### Controller Imports from server.ts (Circular Risk)
## Error Handling
- Controllers: `try { ... } catch (error) { next(error) }` — see `server/src/controller/message.controller.ts` and `server/src/controller/user.controller.ts`
- Global handler: `server/src/middleware/error.ts` — always returns `500` with `error.message`; no distinction between operational and programmer errors
- Input validation: `node-input-validator` (`Validator`) used in controllers before DB operations; returns `422 UNPROCESSABLE_ENTITY` on failure via `ErrorResponse`
- Frontend: Zustand actions catch errors and call `set({ error: error.message })`; critical errors also call `Alert.alert()`
## Cross-Cutting Concerns
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
