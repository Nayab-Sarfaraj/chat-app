# Technology Stack

**Analysis Date:** 2026-05-21

## Languages

**Primary:**
- TypeScript ~5.9.2 - Used across both frontend (`frontend/`) and backend (`server/src/`)

**Secondary:**
- TSX (TypeScript + JSX) - React Native UI components in `frontend/app/` and `frontend/components/`

## Runtime

**Environment:**
- Node.js (server targets Node 22 via `@tsconfig/node22`) — `server/`
- React Native (Hermes engine via Expo) — `frontend/`

**Package Manager:**
- npm (both workspaces have `package-lock.json`)
- Lockfiles: Present in `frontend/package-lock.json` and `server/package-lock.json`

## Frameworks

**Frontend:**
- Expo ~54.0.6 — React Native build toolchain and SDK (`frontend/`)
- React Native 0.81.4 — Mobile UI framework (`frontend/`)
- React 19.1.0 — UI library (`frontend/`)
- Expo Router ~6.0.3 — File-based routing (`frontend/app/`, entry: `expo-router/entry`)

**Backend:**
- Express ^5.1.0 — HTTP server (`server/src/server.ts`)
- Socket.IO ^4.8.1 — Real-time WebSocket server (`server/src/server.ts`)

**Testing:**
- Not detected — no test framework found in either `frontend/` or `server/`

**Build/Dev:**
- tsx ^4.20.5 — TypeScript execution for development (`server/` dev server: `tsx --watch src/index.ts`)
- tsc — TypeScript compiler for production build (`server/src/` → `server/dist/`)
- Expo CLI — Dev bundler and simulator launcher for frontend

## Key Dependencies

**Frontend Critical:**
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

**Backend Critical:**
- `@supabase/supabase-js` ^2.56.1 — JWT auth verification + admin user lookup (`server/src/config/supabase.ts`, `server/src/middleware/auth.ts`)
- `mongoose` ^8.18.0 — MongoDB ODM, all data models (`server/src/models/`)
- `socket.io` ^4.8.1 — Real-time events server (`server/src/server.ts`)
- `cors` ^2.8.5 — CORS middleware (`server/src/server.ts`)
- `dotenv` ^17.2.1 — Environment variable loading (`server/src/config/env.ts`)
- `http-status` ^2.1.0 — HTTP status code constants (`server/src/controller/`)
- `node-input-validator` ^4.5.1 — Request body validation (`server/src/controller/user.controller.ts`, `server/src/controller/message.controller.ts`)

## Configuration

**Frontend Environment:**
- No `.env` file detected — Supabase URL and anon key are hardcoded in `frontend/lib/supabase.ts`
- API base URL hardcoded to `http://localhost:8080/api` in `frontend/lib/api.ts`
- Socket server URL hardcoded to `http://10.55.199.45:8080` in `frontend/lib/socket.ts`
- Google OAuth client IDs configured in `frontend/app.json` and `frontend/components/auth/SignInWithGoogle.tsx`
- TypeScript paths alias: `@/*` → `./*` (`frontend/tsconfig.json`)

**Backend Environment:**
- `.env` file present at `server/.env` — contains `PORT`, `DB_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_ROLE_KEY`
- Env vars loaded via `dotenv` and exported through `server/src/config/env.ts`
- TypeScript: strict mode, `nodenext` modules, `esnext` target, `verbatimModuleSyntax` (`server/tsconfig.json`)
- ESM (`"type": "module"` in `server/package.json`)

**Build:**
- Frontend: `expo start`, `expo run:ios`, `expo run:android` — managed workflow
- Backend: `tsc --build` → outputs to `server/dist/`, run with `node ./dist/index.js`
- Backend dev: `tsx --watch src/index.ts`
- Frontend lint: `expo lint` (ESLint with `eslint-config-expo`)
- Backend lint/format: `eslint` + `prettier` configured

## Platform Requirements

**Development:**
- Node.js 22 (server)
- Xcode (iOS simulator) / Android Studio (Android emulator) for frontend
- MongoDB instance accessible via `DB_URL`
- Supabase project with anon key and service role key

**Production:**
- Server: Any Node.js 22+ environment; compiles to `server/dist/`
- Frontend: Expo-managed iOS/Android builds; also supports web via `expo start --web` with static output

---

*Stack analysis: 2026-05-21*
