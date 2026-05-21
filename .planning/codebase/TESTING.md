# Testing Patterns

**Analysis Date:** 2026-05-21

## Test Framework

**Runner:** Not configured — no test runner is installed or configured in either `frontend/` or `server/`.

**Assertion Library:** None

**Config Files:** None detected
- No `jest.config.*`, `vitest.config.*`, `mocha.*`, or equivalent in `frontend/` or `server/`
- No `test` script in `frontend/package.json` or `server/package.json`

**Run Commands:**
```bash
# No test commands configured in either project
# frontend/package.json scripts: start, reset-project, android, ios, web, lint
# server/package.json scripts: build, start, compile-start, type-check, lint, lint:fix, format, format:check, dev
```

## Test File Organization

**Location:** No test files exist anywhere in the codebase.

```bash
# Verified: find returned no results for
# *.test.ts, *.test.tsx, *.spec.ts, *.spec.tsx
```

**Naming:** No established pattern — none exist.

**Structure:** No `__tests__/` directories or co-located test files found.

## Test Structure

**Suite Organization:** Not established. No tests exist to observe a pattern.

**Patterns:**
- No setup pattern
- No teardown pattern
- No assertion pattern

## Mocking

**Framework:** None installed.

**What to Mock (recommended when tests are added):**
- `axios` / `@/lib/api` — the axios instance used by all frontend data fetching
- `@supabase/supabase-js` — Supabase auth calls in sign-in/sign-up flows and `frontend/lib/supabase.ts`
- `socket.io-client` — socket connection created in `frontend/lib/socket.ts`
- `mongoose` models — `User`, `Message`, `Conversation` in server controllers
- `node-input-validator` `Validator` class — used inline in server controllers
- `expo-router` `router` object — for navigation assertion in screen components

**What NOT to Mock (recommended):**
- Zustand store logic — test stores directly by calling actions and asserting state
- `frontend/utils/formatDate.ts` — pure function, test directly
- `server/src/utils/helpers/apiResponse.ts` — pure functions, test directly

## Fixtures and Factories

**Test Data:** No fixtures or factories exist.

**Location:** No `fixtures/`, `factories/`, or `__mocks__/` directories exist.

**Recommended structure when added:**
```
server/src/__tests__/
  fixtures/
    user.fixture.ts
    message.fixture.ts
  controllers/
    user.controller.test.ts
    message.controller.test.ts
  middleware/
    auth.test.ts

frontend/__tests__/
  stores/
    user.store.test.ts
    message.store.test.ts
  utils/
    formatDate.test.ts
  components/
    Message.test.tsx
```

## Coverage

**Requirements:** None enforced — no coverage tooling configured.

**View Coverage:**
```bash
# Not available — no test runner configured
```

## Test Types

**Unit Tests:** Not present. High-value targets when added:
- `server/src/utils/helpers/apiResponse.ts` — `SuccessResponse` and `ErrorResponse` pure functions
- `frontend/utils/formatDate.ts` — `formatDate` pure function wrapping dayjs
- `server/src/middleware/error.ts` — global error handler
- `server/src/middleware/auth.ts` — `isAuthenticated` middleware
- Zustand store actions in `frontend/store/user.ts` and `frontend/store/message.ts`

**Integration Tests:** Not present. High-value targets when added:
- Server controller + MongoDB model integration using `mongodb-memory-server`
- `sendMessage` controller: creates Conversation if absent, persists Message, emits socket event
- `getMessages` controller: returns populated conversation messages

**E2E Tests:** Not used. Framework: Not selected.

## Recommended Test Stack (when tests are added)

**Server:**
```bash
# Recommended additions to server/package.json devDependencies
"vitest": "^2.x",
"@vitest/coverage-v8": "^2.x",
"supertest": "^7.x",
"mongodb-memory-server": "^10.x"
```

**Frontend:**
```bash
# Recommended additions to frontend/package.json devDependencies
"jest": "^29.x",
"jest-expo": "^latest",
"@testing-library/react-native": "^13.x",
"@testing-library/jest-native": "^5.x"
```

## Common Patterns (recommended when tests are added)

**Async Testing:**
```typescript
// Server controller test with supertest
import request from "supertest";
import app from "../../server.js";

it("registers a new user", async () => {
  const res = await request(app)
    .post("/api/user/register")
    .send({ email: "test@test.com", supabaseId: "uuid-123" });
  expect(res.status).toBe(201);
  expect(res.body.success).toBe(true);
  expect(res.body.data.email).toBe("test@test.com");
});
```

**Store Action Testing:**
```typescript
// Frontend Zustand store test
import { useMessageStore } from "@/store/message";
import { api } from "@/lib/api";
import { vi } from "vitest";

vi.mock("@/lib/api");

it("fetchConversation sets messages on success", async () => {
  vi.mocked(api.get).mockResolvedValueOnce({ data: { data: [{ _id: "1", message: "hi" }] } });
  const { fetchConversation } = useMessageStore.getState();
  await fetchConversation("receiver-uuid");
  expect(useMessageStore.getState().messages).toHaveLength(1);
});
```

**Error Testing:**
```typescript
// Verify store sets error string on failure
it("fetchUsers sets error state on API failure", async () => {
  vi.mocked(api.get).mockRejectedValueOnce(new Error("Network error"));
  await useUserStore.getState().fetchUsers();
  expect(useUserStore.getState().error).toBe("Network error");
  expect(useUserStore.getState().usersLoading).toBe(false);
});
```

**Middleware Testing:**
```typescript
// isAuthenticated middleware
import { isAuthenticated } from "../../middleware/auth.js";
import supabase from "../../config/supabase.js";
import { vi } from "vitest";

vi.mock("../../config/supabase.js");

it("calls next() when token is valid", async () => {
  vi.mocked(supabase.auth.getUser).mockResolvedValueOnce({ data: { user: { id: "user-1" } }, error: null });
  const req = { headers: { authorization: "Bearer valid-token" } } as any;
  const res = {} as any;
  const next = vi.fn();
  await isAuthenticated(req, res, next);
  expect(next).toHaveBeenCalledWith(); // no error argument
  expect(req.user).toEqual({ id: "user-1" });
});
```

---

*Testing analysis: 2026-05-21*
