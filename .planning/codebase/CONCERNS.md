# Codebase Concerns

**Analysis Date:** 2026-05-21

---

## Security Considerations

**Hardcoded Supabase credentials in frontend source:**
- Risk: The Supabase project URL and anon key are embedded as plain strings in source code and will be committed to version control.
- Files: `frontend/lib/supabase.ts` (lines 4-5)
- Current mitigation: Supabase anon keys have row-level security restrictions, but the key being public is still a risk surface.
- Recommendations: Move to `expo-constants` with `app.config.js` reading from `.env` via `process.env`. Use `EXPO_PUBLIC_` prefixed variables.

**Google OAuth client ID hardcoded in source:**
- Risk: Web and iOS Google OAuth client IDs are embedded in the component file and committed to version control.
- Files: `frontend/components/auth/SignInWithGoogle.tsx` (lines 38-40)
- Current mitigation: None — OAuth client IDs are semi-public but exposing them directly enables enumeration.
- Recommendations: Move to environment-driven config alongside the Supabase credentials.

**`DELETE /api/user` route has no authentication guard:**
- Risk: The delete route calls `deleteUser` without `isAuthenticated` middleware, then falls back to a hardcoded UUID when `req.user` is absent.
- Files: `server/src/routes/user.routes.ts` (line 13), `server/src/controller/user.controller.ts` (lines 52-56)
- Current mitigation: None — any unauthenticated caller can trigger a soft-delete against the hardcoded UUID.
- Recommendations: Add `isAuthenticated` before `deleteUser` on the delete route chain, and remove the hardcoded fallback UUID.

**`GET /api/user/get-all-user` route is unauthenticated:**
- Risk: The full list of registered users (names, emails, avatars) is accessible without any token.
- Files: `server/src/routes/user.routes.ts` (line 14)
- Current mitigation: None.
- Recommendations: Add `isAuthenticated` middleware to this route.

**CORS wildcard `origin: "*"` on HTTP layer:**
- Risk: Express CORS is configured to allow all origins, which combined with `credentials: true` is logically contradictory and browsers will reject credentialed cross-origin requests.
- Files: `server/src/server.ts` (line 13)
- Current mitigation: None — the contradictory config means `credentials: true` has no effect, but the wildcard still allows all origins for non-credentialed requests.
- Recommendations: Set `origin` to an explicit allowlist matching the deployed frontend URL.

**Socket.IO CORS hardcoded to `localhost:3000` (wrong stack):**
- Risk: The Socket.IO CORS origin is set to `http://localhost:3000` with a comment referencing a "Next.js frontend", but this is a React Native app connecting on port 8080. This config is a leftover from a different project and may block production WebSocket connections.
- Files: `server/src/server.ts` (lines 20-23)
- Current mitigation: React Native WebSocket connections bypass browser CORS enforcement, so this does not currently block functionality — but it is wrong and will cause issues if a web client is added.
- Recommendations: Align Socket.IO CORS origin with the actual client URLs and remove stale comments.

**Auth middleware logs full user object on every authenticated request:**
- Risk: The `req.user` (Supabase user object including email, metadata) is logged to stdout via `console.log(data)` on every authenticated request. In production this creates sensitive data in server logs.
- Files: `server/src/middleware/auth.ts` (line 19)
- Current mitigation: None.
- Recommendations: Remove or replace with structured logging that redacts PII.

---

## Known Bugs

**`setMessages` is destructured from `useMessageStore` but does not exist in the store:**
- Symptoms: `chat/index.tsx` destructures `setMessages` from `useMessageStore()`, but the store only exports `addMessage`. This will cause a runtime `TypeError: setMessages is not a function` when a new socket message arrives.
- Files: `frontend/app/chat/index.tsx` (line 32, 43), `frontend/store/message.ts` (IMessageStore interface)
- Trigger: Receiving a `newMessage` socket event while on the chat screen.
- Workaround: None — incoming real-time messages silently fail to appear.

**Non-existent `useAPI` default export imported in `useSignUp`:**
- Symptoms: `useSignUp.ts` imports `useAPI` as a default export from `@/lib/api`, but `api.ts` exports no default — it only exports the named `api` axios instance. The named `api` import on the same line is correct but the default import will be `undefined`.
- Files: `frontend/hooks/useSignUp.ts` (line 1)
- Trigger: Any module bundler tree-shake or strict mode evaluation.
- Workaround: The hook currently does not use the `useAPI` variable, so there is no visible crash, but the import is broken and will cause a lint error.

**`useUsersAPI` hook has no dependency array — fires on every render:**
- Symptoms: `useEffect` in `useUsersAPI` has no second argument, causing it to call `getAllUsers()` on every render cycle and producing an infinite API call loop whenever the hook is mounted.
- Files: `frontend/hooks/useUsers.ts` (lines 17-19)
- Trigger: Any component that mounts `useUsersAPI`.
- Workaround: The hook is not currently imported by any screen (users are fetched via Zustand store instead), but it is exported and available for accidental use.

**Hardcoded receiver UUID in `useMessageAPI`:**
- Symptoms: `useGetAllMessages` in `useMessageAPI` fetches messages for a hardcoded UUID (`7117ba0b-3853-4003-8a95-073602ceca3f`) instead of accepting a dynamic `receiverId` parameter.
- Files: `frontend/hooks/useMessageAPI.ts` (line 11)
- Trigger: Any call to `useGetAllMessages()`.
- Workaround: The hook is not called by any current screen. It appears to be a development leftover.

**Hardcoded fallback UUID in `deleteUser` controller:**
- Symptoms: When `req.user` is absent (unauthenticated request), the delete query falls back to a hardcoded UUID `40d7b1d9-8437-4043-87ea-d4d27c4f8225` — soft-deleting a real or test user's record.
- Files: `server/src/controller/user.controller.ts` (line 53)
- Trigger: Any unauthenticated DELETE to `/api/user`.
- Workaround: None.

**Sign-up name field error display uses wrong condition:**
- Symptoms: The name field error in the sign-up form is rendered inside `if (errors.email)` instead of `if (errors.name)`, so the name validation message only shows when the email field also has an error.
- Files: `frontend/app/(auth)/sign-up/index.tsx` (lines 75-77)
- Trigger: Submitting sign-up with an invalid name but valid email — no name error is shown.
- Workaround: None visible to the user.

**`handleSendMessage` clears the input before the API call resolves:**
- Symptoms: `setMessage("")` is called before `await sendMessage(...)` completes. If `sendMessage` fails, the message text is lost and the user has no way to retry without retyping.
- Files: `frontend/app/chat/index.tsx` (lines 62-65)
- Trigger: Any network error during message send.
- Workaround: None.

**Socket emits `message` event globally (`io.emit`) instead of to a specific room:**
- Symptoms: The server's `socket.on("message", ...)` handler broadcasts the raw event to ALL connected clients via `io.emit("recieve", data)`, not just the conversation participants.
- Files: `server/src/server.ts` (lines 31-34)
- Trigger: Any client emitting a `"message"` event.
- Workaround: The chat screen uses the targeted `"newMessage"` event (via `getRecieverSocketId`) for persistence-backed delivery — so this listener is a parallel, broken broadcast path.

---

## Tech Debt

**Dual socket connection per screen mount:**
- Issue: `useSocket` is a plain function (not a hook with memoization) that calls `io(...)` every time it is invoked. Both `chat/index.tsx` and `(tabs)/index.tsx` and `ChatHeader.tsx` each call `useSocket()`, creating three separate socket connections per session.
- Files: `frontend/lib/socket.ts`, `frontend/app/chat/index.tsx` (line 31), `frontend/app/(tabs)/index.tsx` (line 16), `frontend/components/ChatHeader.tsx` (line 9)
- Impact: Multiple WebSocket connections to the server per user; the `userSocketMap` on the server will contain the most recent socket ID, making earlier connections orphaned listeners. Real-time events may go to the wrong socket.
- Fix approach: Create the socket as a singleton module-level instance or manage it via a React context/Zustand store with connect/disconnect lifecycle control.

**Hardcoded device IP for socket connection:**
- Issue: The socket URL is set to `http://10.55.199.45:8080` (a local network IP) rather than an environment-driven value. The correct URL for the API (`localhost:8080`) is in `api.ts` but not used for sockets.
- Files: `frontend/lib/socket.ts` (line 8)
- Impact: Socket connection fails on any device not on the original developer's local network.
- Fix approach: Use an `EXPO_PUBLIC_SOCKET_URL` environment variable consistent with the API base URL pattern.

**Axios base URL hardcoded to `localhost`:**
- Issue: `api.ts` sets `baseURL` to `http://localhost:8080/api`. This works in simulators but fails on physical Android devices (which cannot resolve `localhost` to the dev machine).
- Files: `frontend/lib/api.ts` (line 6)
- Impact: All API calls fail on physical Android devices unless the URL is manually changed.
- Fix approach: Use `EXPO_PUBLIC_API_URL` env variable, defaulting to `http://10.0.2.2:8080/api` for Android emulator and `http://localhost:8080/api` for iOS.

**Unused dead code — `loadEnv.ts` utility:**
- Issue: `loadEnv.ts` defines a `loadEnv()` function that manually resolves `__dirname` and calls `dotenv.config()`. The server already calls `import "dotenv/config"` at the top of `index.ts` and `server.ts`, making this utility redundant and unused.
- Files: `server/src/utils/loadEnv.ts`
- Impact: Maintenance confusion; a developer may call `loadEnv()` thinking it is needed.
- Fix approach: Delete the file.

**Orphaned `messageSchema` variable in model files:**
- Issue: Both `message.model.ts` and `conversation.model.ts` declare `const messageSchema = new mongoose.Schema({})` on line 2 that is never used — the actual schemas are defined separately below.
- Files: `server/src/models/message.model.ts` (line 2), `server/src/models/conversation.model.ts` (line 2)
- Impact: Dead code; no runtime impact but indicates copy-paste scaffolding.
- Fix approach: Remove both unused `messageSchema` declarations.

**`userSocketMap` is untyped (`{}`) in TypeScript strict mode:**
- Issue: `userSocketMap` is declared as `const userSocketMap={}` with no type annotation. In strict mode, index access returns `never` or `any` depending on TypeScript version, and the `noUncheckedIndexedAccess` flag in tsconfig makes all reads potentially `undefined` — not reflected in the code.
- Files: `server/src/server.ts` (line 18)
- Impact: Type safety gap around socket ID lookups; `getRecieverSocketId` returns `undefined` silently.
- Fix approach: Type as `Record<string, string>`.

**`Channel` and `Confession` tabs are empty stubs:**
- Issue: Both tab screens render a single `<Text>` placeholder with no functionality.
- Files: `frontend/app/(tabs)/channel/index.tsx`, `frontend/app/(tabs)/confession/index.tsx`
- Impact: Dead navigation targets visible to users.
- Fix approach: Either implement the features or hide the tabs until they are ready.

**`updateUser` controller only updates `bio` field despite generic name:**
- Issue: `updateUser` accepts the full `req.body` but only patches the `bio` field — the controller name implies general-purpose update capability.
- Files: `server/src/controller/user.controller.ts` (lines 74-82)
- Impact: Callers cannot update `name` or `avatar` via this endpoint without a code change.
- Fix approach: Either rename to `updateBio` to match actual behavior, or extend to accept an allowlisted set of fields.

**Account screen `uploadBtn` is a non-functional UI element:**
- Issue: The camera upload button on the account screen has a press handler area but no `onPress` handler — tapping it does nothing.
- Files: `frontend/app/(tabs)/account/index.tsx` (lines 32-34)
- Impact: Users cannot update their avatar despite the UI implying they can.
- Fix approach: Implement avatar upload flow or remove the button until ready.

**`BioCard` component receives `profile` but `profileLoading` state initializes `bio` from `profile?.bio` before profile is fetched:**
- Issue: `useState(profile?.bio ?? "")` in `Account` runs before `fetchProfile()` resolves, so `bio` state always initializes to `""` on first render. The edit field will be blank even if the user has a stored bio.
- Files: `frontend/app/(tabs)/account/index.tsx` (line 9)
- Impact: Users see a blank bio edit field until they manually interact with it.
- Fix approach: Sync bio state with a `useEffect` watching `profile`.

---

## Performance Bottlenecks

**`getMessages` performs a full `populate("messages")` with no pagination:**
- Problem: Loading a conversation fetches all messages in the conversation with a single Mongoose `.populate()` call and returns the full array to the client.
- Files: `server/src/controller/message.controller.ts` (lines 79-83)
- Cause: No limit, skip, or cursor pagination applied to the messages query.
- Improvement path: Add `options: { sort: { createdAt: -1 }, limit: 50 }` to the populate call and implement cursor-based pagination on the client.

**All users fetched without pagination on the home screen:**
- Problem: `GET /api/user/get-all-user` returns every active user in the database as a single response.
- Files: `server/src/controller/user.controller.ts` (lines 91-100), `frontend/app/(tabs)/index.tsx` (line 22)
- Cause: No limit or pagination in the Mongoose query.
- Improvement path: Add server-side pagination with a `limit`/`page` query param; add search/filter.

**No database indexes on frequently queried fields:**
- Problem: `Conversation.findOne({ participants: { $all: [senderId, receiverId] } })` and `User.findOne({ supabaseId: ... })` run without any indexes defined in the schemas.
- Files: `server/src/models/conversation.model.ts`, `server/src/models/user.model.ts`, `server/src/models/message.model.ts`
- Cause: No `index: true` or compound index defined on `participants`, `supabaseId`, `senderId`/`receiverId`.
- Improvement path: Add `index: true` to `supabaseId` in `UserSchema`, add a compound index on `ConversationSchema.participants`, and index `MessageSchema` on `senderId` + `receiverId`.

---

## Fragile Areas

**Socket connection lifecycle (no cleanup on screen unmount):**
- Files: `frontend/app/chat/index.tsx`, `frontend/app/(tabs)/index.tsx`, `frontend/components/ChatHeader.tsx`
- Why fragile: `useSocket()` creates a new socket on every call with no `socket.disconnect()` in cleanup. Navigating between screens accumulates live connections. The `"newMessage"` listener cleanup in `chat/index.tsx` calls `socket.off` on the correct event, but the socket itself is never closed.
- Safe modification: Refactor socket into a singleton with an explicit connect/disconnect tied to app lifecycle (e.g., Zustand middleware or a top-level React context in `_layout.tsx`).
- Test coverage: None.

**Conversation creation race condition:**
- Files: `server/src/controller/message.controller.ts` (lines 45-52)
- Why fragile: The send-message flow does a read-then-write (`findOne` then `create`) on `Conversation` without any transaction or atomic upsert. Two simultaneous first messages between the same users can create duplicate conversation documents.
- Safe modification: Replace with `Conversation.findOneAndUpdate({ participants: { $all: [...] } }, { $setOnInsert: { participants: [...] } }, { upsert: true, new: true })`.
- Test coverage: None.

**Auth state race on app startup:**
- Files: `frontend/app/_layout.tsx` (lines 15-32)
- Why fragile: Two concurrent async operations run on mount: `fetchUserAndSession()` (fetching the stored session) and `onAuthStateChange` (subscribing to live events). The `SIGNED_OUT` redirect fires immediately on subscription setup if the session has expired, potentially redirecting before the initial fetch confirms the state. There is no loading gate on the root layout.
- Safe modification: Gate the stack render behind a loading state that resolves only after `fetchUserAndSession` completes.
- Test coverage: None.

**`receiver` params from `useLocalSearchParams` are unvalidated strings:**
- Files: `frontend/app/chat/index.tsx` (lines 29, 38, 65)
- Why fragile: `receiver.supabaseId` comes from URL search params as a string. If navigation occurs without the required params (deep link, programmatic nav bug), `fetchConversation(undefined)` and `sendMessage(undefined, message)` are called with `undefined`, sending malformed API requests.
- Safe modification: Add a guard at the top of the component and validate that `supabaseId` is a non-empty string before using it.
- Test coverage: None.

---

## Test Coverage Gaps

**No tests exist anywhere in the codebase:**
- What's not tested: All server controllers, middleware, models, socket logic, and all frontend screens, hooks, and stores.
- Files: All files in `server/src/` and `frontend/app/`, `frontend/hooks/`, `frontend/store/`, `frontend/components/`
- Risk: Every code path can break silently. Bugs like the `setMessages`/`addMessage` mismatch and the missing auth guard on DELETE exist undetected.
- Priority: High — no test runner is configured on either side.

---

## Missing Critical Features

**No input sanitization on message content:**
- Problem: Raw message strings are stored in MongoDB and re-emitted via socket without any sanitization or length limiting.
- Blocks: Safe storage; a user can store arbitrarily long strings or special characters that could cause rendering issues on certain clients.

**No token refresh handling in the API interceptor:**
- Problem: The axios interceptor in `api.ts` attaches the current token but has no response interceptor to detect `401` responses and refresh the Supabase session token.
- Files: `frontend/lib/api.ts`
- Blocks: Long-lived sessions — once the access token expires, all API calls will silently return 401s with no automatic recovery.

**No error boundary in the React Native app:**
- Problem: There is no React error boundary wrapping the navigator or any major screen. An unhandled render-time exception will crash the entire app with the React Native red screen in development or a white screen in production.
- Files: `frontend/app/_layout.tsx`

---

*Concerns audit: 2026-05-21*
