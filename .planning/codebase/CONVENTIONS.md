# Coding Conventions

**Analysis Date:** 2026-05-21

## Naming Patterns

**Files:**
- React Native screen files: PascalCase named function exported as default — `SignInScreen`, `ChatScreen`, `Account`
- Component files: PascalCase filename matching the export — `Message.tsx`, `ChatHeader.tsx`, `SafeScreen.tsx`
- Hook files: camelCase starting with `use` — `useSignUp.ts`, `useMessageAPI.ts`, `useUsers.ts`
- Store files: camelCase noun — `user.ts`, `message.ts` (in `frontend/store/`)
- Server controller files: `<noun>.controller.ts` — `user.controller.ts`, `message.controller.ts`
- Server model files: `<noun>.model.ts` — `user.model.ts`, `message.model.ts`
- Server route files: `<noun>.routes.ts` — `user.routes.ts`, `message.routes.ts`
- Utility files: camelCase — `formatDate.ts`, `apiResponse.ts`

**Functions (Frontend):**
- React components: PascalCase — `const ChatScreen = () => {}`
- Handler functions: `handle` prefix + PascalCase action — `handleSendMessage`, `handleEdit`
- Navigation functions: `navigateTo` prefix — `navigateToChat`
- Async operations in stores: camelCase verb phrases — `fetchUsers`, `fetchProfile`, `editBio`, `sendMessage`
- Custom hook factories: camelCase `use` prefix — `useSocket`, `useMessageAPI`

**Functions (Server):**
- Controller exports: camelCase verb phrases — `register`, `deleteUser`, `updateUser`, `getAllUser`, `getMe`
- Middleware exports: camelCase verb phrases — `isAuthenticated`
- Utility exports: PascalCase for response helpers — `SuccessResponse`, `ErrorResponse`

**Variables:**
- camelCase throughout both projects
- Boolean state: descriptive adjective — `isEditing`, `isOnline`, `isUser`
- Loading state: `loading`, `usersLoading`, `profileLoading` (noun prefix for domain-specific loading)
- Error state: `error` (string | null pattern)

**Types and Interfaces (Frontend):**
- Interfaces: `I` prefix for prop shapes and complex objects — `IMessage`, `IMessageStore`, `IUsesComponentProps`
- Component prop interfaces: `I<ComponentName>Props` — `IUsesComponentProps`
- Zod schema types: camelCase + `FormSchema`/`FormType` suffix — `signInFormSchema`, `signInFormType`
- Zustand store types: `<Noun>Store` suffix — `UserStore`, `IMessageStore`
- Backend DTO interfaces: `<Noun>FromBackend` — `UserFromBackend`

**Types and Interfaces (Server):**
- Model interfaces: `I<ModelName>` and `I<ModelName>Document` for Mongoose — `IUser`, `IMessages`, `IMessageDocument`
- Enums: SCREAMING_SNAKE_CASE values — `STATUS.ACTIVE`, `STATUS.DELETED`
- Response type: `APIResponseType`

**Enums:**
- Server uses `enum` keyword with SCREAMING_SNAKE_CASE values — `enum STATUS { ACTIVE = "ACTIVE", DELETED = "DELETED" }`

## Code Style

**Formatting (Server):**
- Tool: Prettier — `prettier --write .` configured in `server/package.json`
- Config file: not present (uses Prettier defaults)
- Commands: `npm run format`, `npm run format:check`

**Formatting (Frontend):**
- No Prettier config present; ESLint only
- Tool: `eslint-config-expo` via `frontend/eslint.config.js`

**Linting (Server):**
- Tool: ESLint — `npm run lint`, `npm run lint:fix`
- Config: not a dedicated config file found (uses package.json scripts)

**Linting (Frontend):**
- Tool: ESLint with Expo preset — `expo lint`
- Config: `frontend/eslint.config.js` (flat config format, `eslint-config-expo/flat`)
- Ignores: `dist/*`

**TypeScript:**
- Both projects use `strict: true`
- Server: `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, `verbatimModuleSyntax: true`
- Frontend: extends `expo/tsconfig.base`, path alias `@/*` maps to root
- Server: `module: "nodenext"`, uses `.js` extensions on imports (`import ... from "./config/db.js"`)

## Import Organization

**Frontend pattern (observed):**
1. React/React Native core imports — `import React from "react"`, `import { View, Text } from "react-native"`
2. Expo packages — `import { router } from "expo-router"`
3. Third-party packages — `import { useForm } from "react-hook-form"`
4. Internal path-aliased imports using `@/` — `import { useUserStore } from "@/store/user"`, `import { api } from "@/lib/api"`

**Path Aliases (Frontend):**
- `@/*` resolves to the `frontend/` root (configured in `frontend/tsconfig.json`)
- All internal imports use `@/` prefix — never relative paths across directories

**Server pattern (observed):**
1. Third-party packages — `import express from "express"`, `import status from "http-status"`
2. Internal relative imports with `.js` extensions — `import User from "../models/user.model.js"`

**Server import rule:**
- Always use `.js` file extension on relative imports (required by `"module": "nodenext"`)

## Error Handling

**Server pattern — try/catch with next(error):**
```typescript
// All controller functions follow this pattern exactly
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // ...business logic...
    return SuccessResponse(res, status.CREATED, { message: "...", data: user });
  } catch (error) {
    next(error); // delegates to globalErrorHandler middleware
  }
};
```

**Server global error handler:**
- Located at `server/src/middleware/error.ts`
- Catches all unhandled errors passed via `next(error)`
- Returns `500 INTERNAL_SERVER_ERROR` with `error.message`

**Server validation pattern:**
```typescript
// node-input-validator used in controllers before business logic
const v = new Validator(req.body, { email: "required|email" });
const matched = await v.check();
if (!matched) return ErrorResponse(res, status.BAD_REQUEST, { error: v.errors, message: "Validation Error" });
```

**Frontend pattern — try/catch with state error:**
```typescript
// Zustand store actions follow this pattern
fetchUsers: async () => {
  try {
    set({ usersLoading: true, error: null });
    const { data } = await api.get("/user/get-all-user");
    set({ users: data.data, usersLoading: false });
  } catch (error) {
    console.error("Error while fetching the users", error);
    if (error instanceof Error) set({ error: error.message });
  }
}
```

**Frontend `instanceof Error` guard:**
- All store catch blocks check `if (error instanceof Error)` before accessing `.message`
- Hook catch blocks (e.g. `useSignUp.ts`) use `console.log(error.message)` without the guard (inconsistent)

**Frontend API response pattern:**
- No centralized error interceptor on axios — errors surface as caught exceptions
- Successful responses always unwrapped via `const { data } = await api.get(...)`, then `data.data` for payload

## API Response Shape

**Server always returns this shape:**
```typescript
// SuccessResponse / ErrorResponse in server/src/utils/helpers/apiResponse.ts
{
  success: boolean,     // true / false
  message: string,      // "" if not provided
  data: object | [],    // {} if not provided
  error: string | {}    // {} if not provided
}
```

**Frontend unwraps as:**
```typescript
const { data } = await api.get("/user/get-all-user");
// data = { success, message, data: [...], error }
const users = data.data; // actual payload always at data.data
```

## Logging

**Framework:** `console` — both projects use only native console methods. No structured logging library.

**Server patterns:**
- `console.log(...)` used liberally in controllers and socket handlers (debug-level noise left in production code)
- `console.log("SUCCESSFULLY CONNECTED TO DB")` on startup — `server/src/config/db.ts`
- No log levels enforced; `console.error` not used in server code

**Frontend patterns:**
- `console.log(...)` used in store actions for debugging — `fetchUsers`, `fetchProfile`, etc.
- `console.error(...)` used in hooks like `useUsers.ts` and store fetch actions for caught errors
- `console.log` left in submit handlers (e.g. `onSubmit` in sign-in screen)

## Form Validation

**Frontend — react-hook-form + zod:**
```typescript
// Schema defined in types/auth/index.ts
export const signInFormSchema = z.object({
  email: z.email("Please enter a valid email"),
  password: z.string().min(6, "Password must be 6 character long"),
});
export type signInFormType = z.infer<typeof signInFormSchema>;

// Usage in screen component
const form = useForm<signInFormType>({
  defaultValues: { email: "", password: "" },
  resolver: zodResolver(signInFormSchema),
});
```

- Zod schemas live in `frontend/types/auth/index.ts`
- Types are inferred from schemas with `z.infer<typeof schema>`
- Field errors displayed inline via `{errors.email && <Text>{errors.email.message}</Text>}`
- Root-level errors (server errors) set via `setError("root", { message: ... })`

**Server — node-input-validator:**
- Inline inside controller functions (not abstracted to middleware)
- Validation rules are string-format: `"required|email"`, `"required|string"`

## Styling

**React Native StyleSheet pattern:**
- All components define styles via `StyleSheet.create({})` at the bottom of the file
- Inline style merging with arrays: `style={[styles.base, condition ? styles.variant : styles.other]}`
- Hardcoded hex color values throughout — no shared theme/token file exists
- Common color values: `#3B82F6` (blue), `#FFFFFF` (white), `#000000` (black), `#4F46E5` (indigo)

## Zustand Store Pattern

**All stores follow this structure:**
```typescript
// frontend/store/user.ts, frontend/store/message.ts
export const useXxxStore = create<XxxStore>((set, get) => ({
  // state fields with defaults
  loading: false,
  error: null,
  // async actions
  fetchXxx: async () => {
    try {
      set({ loading: true, error: null });
      const { data } = await api.get("/xxx");
      set({ items: data.data, loading: false });
    } catch (error) {
      if (error instanceof Error) set({ error: error.message });
    }
  },
}));
```

- Store state accessed via selector: `useUserStore((state) => state.fetchUserAndSession)`
- Outside React components (e.g. axios interceptor): `useUserStore.getState().token`

## Comments

**When used:**
- Inline comments explaining non-obvious logic: `// square corner like chat bubbles`
- Commented-out code left in files (see `server/src/server.ts`, `frontend/lib/socket.ts`)
- JSDoc/TSDoc: not used anywhere in this codebase

**Style:**
- Single-line `//` comments only
- No block comments except TSConfig file

## Function Design

**Size:** Functions are kept small and single-purpose. Controllers handle one HTTP action each.

**Parameters:**
- React components: single props destructured object
- Controllers: always `(req, res, next)` — never omit `next`
- Zustand actions: typed parameters matching the store interface

**Return Values:**
- Controllers always use `return SuccessResponse(...)` or `return ErrorResponse(...)` to terminate early
- React components return JSX; guard clauses (`if (!sender) return <ActivityIndicator />`) used before main render

## Module Design

**Exports:**
- Server controllers: named exports only — `export const register = ...`
- Middleware: default export — `export default globalErrorHandler`
- Frontend components: default export — `export default ChatScreen`
- Frontend stores: named export of the Zustand hook — `export const useUserStore = create(...)`
- Frontend types: named exports for interfaces and schemas, default export avoided for types

**Barrel Files:**
- `frontend/types/index.ts`, `frontend/types/auth/index.ts`, `frontend/types/user/index.ts` — each subdirectory has an `index.ts` that re-exports from the directory
- `server/src/routes/index.ts` — aggregates all routers into one `api` router

---

*Convention analysis: 2026-05-21*
