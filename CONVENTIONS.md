# Project Conventions

How we build Maternity's backend and admin panel: the same stack and architecture as Caleemi. Project-specific decisions and deviations are in `CLAUDE.md`.

Rules marked **MUST** are enforced by tooling or review. Everything else is the default; deviate only with a reason.

---

## 1. Stack

| Layer           | Choice                                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------------------------- |
| Runtime         | Node 24 (`.nvmrc` = `24`), `"type": "module"`                                                              |
| Language        | TypeScript 5.6, strict                                                                                     |
| Server          | Express 5, Prisma 7 with `@prisma/adapter-pg` (PostgreSQL 16), Zod 3                                       |
| Client          | React 18, Vite 7, react-router-dom 7, TanStack Query 5, Zustand 5                                          |
| Forms           | react-hook-form 7 + `@hookform/resolvers/zod`                                                              |
| UI              | Tailwind CSS 4 (`@tailwindcss/vite`, `@theme` tokens), shadcn/ui (new-york, Radix), lucide-react, recharts |
| i18n            | i18next + react-i18next (English + Arabic RTL)                                                             |
| Realtime / jobs | socket.io 4, BullMQ 5 + ioredis (optional, degrades without Redis)                                         |
| Security        | helmet (CSP in prod), cors, express-rate-limit, xss input sanitizer, jsonwebtoken, bcrypt                  |
| Logging         | winston (JSON to `logs/`, colorized console in dev), morgan for HTTP                                       |
| Storage / mail  | Cloudinary (local `uploads/` fallback in dev), nodemailer (SMTP)                                           |
| Tooling         | ESLint 9 flat config + typescript-eslint, Prettier 3, Husky 9 + lint-staged, tsx, nodemon, esbuild         |

One repository, one `package.json`, one `tsconfig.json`. No monorepo tooling.

---

## 2. Repository layout

```
.
├── client/                    # Vite root (index.html lives here)
│   └── src/
│       ├── App.tsx            # providers only
│       ├── main.tsx           # createRoot + css + i18n import
│       ├── index.css          # Tailwind import + @theme brand tokens
│       ├── assets/
│       ├── components/        # app-wide components
│       │   ├── form/          # RHFForm + RHF* field wrappers
│       │   └── ui/            # shadcn generated (lint-ignored)
│       ├── config/            # axios.ts, endpoints.ts, routes.ts, query-client.ts
│       ├── contexts/          # React contexts (SocketContext)
│       ├── hooks/             # app-wide hooks (useX.ts)
│       ├── i18n/              # index.ts + locales/en.json, ar.json
│       ├── lib/               # pure helpers (cn, lazyWithRetry, apiError)
│       ├── pages/<audience>/<Feature>/
│       ├── router/            # <audience>.routes.tsx + guards/
│       └── types/             # client-only types (ApiResponse)
├── server/
│   ├── server.ts              # boots HTTP server, Vite/static, sockets, jobs, shutdown
│   ├── app.ts                 # builds the Express app; initializeApp() is memoized
│   ├── serverless.ts          # optional Vercel entry
│   ├── vite.ts / static.ts    # dev Vite middleware / prod static serving
│   ├── config/                # env.ts (Zod), app.config.ts, cors.ts, csp.ts
│   ├── db/                    # prisma.ts, index.ts
│   ├── jobs/                  # BullMQ queues + index.ts (initJobs/closeJobs)
│   ├── middlewares/           # auth, asyncHandler, validator, errorHandler, rateLimiter...
│   ├── modules/<audience>/<feature>/
│   ├── routes/index.ts        # mounts every feature router
│   ├── sockets/
│   └── utils/                 # ApiError, ApiResponse, logger, money, pagination, mailer...
├── shared/                    # imported by BOTH server and client
│   ├── validators/            # Zod schemas = the API contract
│   ├── constants/
│   ├── utils/                 # pure logic both sides need (pricing, policy math)
│   └── types.ts
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   ├── seeds/
│   └── sql/                   # hand-written SQL (extensions, CHECK constraints)
├── script/                    # build.ts and one-off tsx scripts
├── scripts/                   # deploy.sh
├── docs/
└── .github/workflows/
```

`<audience>` is how the product splits its users, e.g. `admin | client | shared` (Caleemi uses `admin | expert | client | shared`). Server modules and client pages use the **same** audience split.

---

## 3. Commands

```bash
npm run dev              # nodemon → tsx server/server.ts; API + Vite SPA on one port (5000)
npm run build            # tsc → prisma generate → tsx script/build.ts
npm start                # node dist/index.cjs (NODE_ENV=production)
npm run check            # tsc typecheck (noEmit)
npm run lint             # eslint .            (lint:fix to autofix)
npm run format           # prettier --write .  (format:check to verify)

npm run db:migrate -- --name <change>   # create + apply a migration
npm run db:migrate:deploy               # apply pending migrations (deploys, fresh DBs)
npm run db:seed                         # seed scripts in prisma/seeds/
npm run db:studio
```

There is no separate client dev command. `postinstall` runs `prisma generate`; `prepare` installs Husky.

There is no test runner by default. Verify every change with `npm run check` and `npm run lint`. If the project adds tests, add `npm test` here.

---

## 4. Tooling config (copy these files)

| File                         | Key settings                                                                                                                                                                                                          |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tsconfig.json`              | includes `client/src`, `shared`, `server`; `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noEmit`, `moduleResolution: bundler`, `jsx: preserve`, paths `@/*` → `client/src/*`, `@shared/*` → `shared/*` |
| `vite.config.ts`             | `root: client`, `envDir: .` (repo root), `build.outDir: dist/public`, same two aliases, plugins `react()` + `tailwindcss()`                                                                                           |
| `eslint.config.js`           | recommended + typescript-eslint; react + react-hooks for `client/**`; node globals for `server/**`; `prettier` last; ignores `dist`, `client/src/components/ui/**`, `*.d.ts`                                          |
| `.prettierrc`                | `semi: true`, `singleQuote: false`, `trailingComma: "es5"`, `printWidth: 80`, `tabWidth: 2`, `arrowParens: "always"`                                                                                                  |
| `.editorconfig`              | LF, UTF-8, 2 spaces, final newline                                                                                                                                                                                    |
| `.npmrc`                     | `legacy-peer-deps=true`                                                                                                                                                                                               |
| `nodemon.json`               | watch `server` + `shared`, ignore `client`, exec `tsx server/server.ts`, `NODE_ENV=development`                                                                                                                       |
| `package.json` `lint-staged` | `*.{ts,tsx}` → `eslint --fix` + `prettier --write`; other text files → `prettier --write`                                                                                                                             |
| `.husky/pre-commit`          | `npx lint-staged`                                                                                                                                                                                                     |
| `components.json`            | shadcn: style new-york, css `client/src/index.css`, aliases under `@/components`, `@/lib`, `@/hooks`                                                                                                                  |

ESLint severity policy:

- `no-explicit-any`, `no-non-null-assertion`, `no-unused-vars` are **warnings**. Don't add new ones. Prefix intentionally unused args with `_`.
- Domain-safety rules (e.g. the money rules in §7.7) are **errors** and block CI.

---

## 5. General code rules

- **MUST** pass `npm run check` and `npm run lint` with zero errors before pushing.
- **Do not add comments while coding.** Make the code explain itself with clear names and small functions. Don't leave TODOs or commented-out code.
- No `req.user!` and no other non-null assertions. Use a helper that throws (`requireUser(req)`).
- `noUncheckedIndexedAccess` is on: `arr[0]` is `T | undefined`. Handle it; don't assert it away.
- Prefer `type` imports for types: `import type { X } from "..."`.
- Enum-like values are `as const` tuples with a derived union, never TS `enum`:
  ```ts
  export const ORDER_STATUSES = ["pending", "paid", "cancelled"] as const;
  export type OrderStatus = (typeof ORDER_STATUSES)[number];
  ```
- Dates go over the wire as ISO strings. Store UTC in the DB. Convert to the viewer's timezone only for display.
- Never commit `.env`, keys or credentials. Every new env var gets an entry in `.example.env` and in `server/config/env.ts`.

### Naming

| Thing                        | Convention                                                       | Example                                                                     |
| ---------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Server feature folder        | camelCase                                                        | `server/modules/admin/discountCode/`                                        |
| Server feature files         | `<feature>.<role>.ts`                                            | `discountCode.routes.ts`, `.controller.ts`, `.service.ts`, `.validators.ts` |
| Server utils                 | camelCase; classes PascalCase                                    | `money.ts`, `pagination.ts`, `ApiError.ts`                                  |
| Shared validators            | camelCase per domain                                             | `shared/validators/discountCode.ts`                                         |
| Zod schemas / inferred types | `xxxSchema` / `XxxInput`, `XxxQuery`                             | `createDiscountSchema` → `CreateDiscountInput`                              |
| Controller handlers          | HTTP verb + noun                                                 | `getDiscounts`, `postDiscount`, `patchDiscount`, `removeDiscount`           |
| Service functions            | domain verb + noun                                               | `listDiscounts`, `createDiscount`, `updateDiscount`, `deleteDiscount`       |
| URL paths                    | kebab-case, plural nouns, REST verbs                             | `GET /discount-codes`, `PATCH /discount-codes/:id`                          |
| Client page folder           | PascalCase, entry `index.tsx`                                    | `pages/admin/DiscountCodes/index.tsx`                                       |
| React components             | PascalCase `.tsx`                                                | `CreateDiscountDialog.tsx`                                                  |
| Hooks                        | `useXxx.ts`                                                      | `useDebouncedValue.ts`                                                      |
| Other client files           | camelCase `.ts`                                                  | `apiError.ts`, `queryClient.ts`                                             |
| Prisma models                | PascalCase singular                                              | `DiscountCode`                                                              |
| Prisma fields                | camelCase; `createdAt`, `updatedAt`, `deletedAt` for soft delete |                                                                             |
| Localized DB fields          | paired                                                           | `name` / `nameAr`                                                           |
| i18n keys                    | nested camelCase by area                                         | `adminDiscounts.form.codeLabel`                                             |

---

## 6. Server architecture

### 6.1 Boot

- `server/server.ts` calls `initializeApp()`, then:
  - **dev**: attaches Vite in middleware mode (`server/vite.ts`), so API and SPA share one port;
  - **prod**: serves `dist/public` (`server/static.ts`) plus a 404 handler;
  - then starts sockets and jobs, and installs graceful shutdown for SIGTERM/SIGINT (close sockets → jobs → HTTP → Prisma → rate-limit store, with a 10 s forced exit).
- `server/app.ts` middleware order: `helmet` (CSP only in prod) → `requestId` → `compression` → rate limiter (off in dev) → `cors` → `cookieParser` → JSON/urlencoded parsers that **skip multipart** (multer handles those), 100 kb limit, raw body kept for webhook signatures → `sanitizeInput` → `morgan` → `app.use("/api", router)` → `errorHandler`.
- `initializeApp()` is memoized so a serverless entry can reuse it.

### 6.2 Feature module = quartet

```
server/modules/<audience>/<feature>/
  <feature>.routes.ts        Router: paths, middlewares, validateBody/Query, asyncHandler
  <feature>.controller.ts    thin: read req → call service → ApiResponse
  <feature>.service.ts       business logic + all Prisma access
  <feature>.validators.ts    re-exports the shared contract
```

**routes**:

```ts
const router = Router();

router.get("/discount-codes", asyncHandler(getDiscounts));
router.post(
  "/discount-codes",
  validateBody(createDiscountSchema),
  asyncHandler(postDiscount)
);
router.patch(
  "/discount-codes/:id",
  validateBody(updateDiscountSchema),
  asyncHandler(patchDiscount)
);
router.delete("/discount-codes/:id", asyncHandler(removeDiscount));

export default router;
```

**controller**: no Prisma, no business rules.

```ts
export async function postDiscount(req: Request, res: Response): Promise<void> {
  const result = await createDiscount(
    requireUser(req).id,
    req.body as CreateDiscountInput
  );
  res.status(201).json(new ApiResponse(201, result, "Discount code created"));
}
```

**service**: takes plain arguments (ids, typed input), never `req`/`res`. Throws `ApiError` for rule violations. Returns plain DTOs (ISO date strings, numbers), not raw Prisma rows with secrets.

**validators**:

```ts
export * from "../../../../shared/validators/discountCode";
```

### 6.3 Mounting and access control

- Every router is imported and mounted in `server/routes/index.ts`. Nothing mounts itself.
- Apply audience guards **once** with a sub-router and mount feature routers under it with bare paths:
  ```ts
  const admin = Router();
  admin.use(authenticate, isAdminArea);
  admin.use(discountCodeRoutes);
  router.use("/admin", admin);
  ```
- Narrow individual routes with `requirePermission("discounts.manage")` when roles have granular permissions.
- Public-but-personalized endpoints use `attachUserIfPresent` (best-effort auth, never 401).

### 6.4 Imports on the server

- Server code uses **relative imports** (`../../../utils/ApiError`, `../../../../shared/validators/x`). The `@/` and `@shared/` aliases are for the client; the esbuild server bundle doesn't resolve them.
- Import Prisma from `server/db` (`import { prisma, type Db } from "../../../db"`).

### 6.5 Response envelope and errors

- Success: `res.status(code).json(new ApiResponse(code, data, "Message", pagination?))` →
  `{ statusCode, data, message, success, pagination? }`.
- Failure: `throw new ApiError(status, "Human-readable message", fieldErrors?)`. Never `res.status(4xx).json(...)` by hand.
- `asyncHandler` forwards thrown errors to `errorHandler`, which logs with `requestId` and returns
  `{ statusCode, data: null, message, success: false, errors }`. In production, non-`ApiError` messages are replaced with "Internal Server Error". In development, `stack` is included.
- Multer errors are mapped to 400/413.
- Use status codes honestly: 400 validation, 401 unauthenticated, 403 forbidden, 404 missing, 409 conflict/state, 422 business rule, 429 rate limit, 503 integration not configured.

### 6.6 Validation

- `validateBody(schema)` replaces `req.body` with the parsed, coerced value.
- `validateQuery` / `validateParams` do the same for `req.query` / `req.params`. Express 5 makes those getter-only, so the middleware redefines the property. Don't reassign them yourself.
- Zod errors become `ApiError(400)` with `errors: [{ field, message }]`; the client maps these onto form fields.
- Express 5 query arrays: send them comma-joined (`?ids=a,b`) and split them in the schema.

### 6.7 Auth

- Access token: short-lived JWT (`JWT_EXPIRES_IN`, default 15m) in `Authorization: Bearer`. The client keeps it **in memory only**.
- Refresh token: httpOnly cookie, rotated on every `/auth/refresh`. Reusing a rotated token counts as theft and revokes all sessions.
- `authenticate` loads the user, rejects inactive accounts, and strips `password` before setting `req.user`.
- Roles are a plain string column on `User`, checked through `authorize(...roles)` helpers (`isAdmin`, `isAdminArea`...). Granular permissions are loaded lazily.
- Use `requireUser(req)` inside handlers.

### 6.8 Config and env

- `server/config/env.ts` parses `process.env` with Zod once at boot. Give dev defaults. In production, require real secrets and **refuse to boot** if one is missing.
- `server/config/app.config.ts` is the only object the rest of the server reads (`appConfig.jwt.secret`, `appConfig.db.poolMax`). Don't read `process.env.X` in feature code.
- `NODE_ENV` is `development | production`. Use `APP_ENV` (`development | staging | production`) to tell staging from production, since both run `NODE_ENV=production`.
- Client env vars must start with `VITE_` and live in the same root `.env` (`envDir` is the repo root).

### 6.9 Database (Prisma)

- `server/db/prisma.ts` builds one `PrismaClient` with `PrismaPg` and a pool (max, idle timeout, connection timeout, `statement_timeout`) from config, plus any `$extends` (e.g. field encryption).
- Export `type Db` (the transaction client type) and type helpers that should work inside or outside a transaction with `db: Db = prisma`.
- Multi-step writes go in `prisma.$transaction(async (tx) => ...)`.
- Use soft delete (`deletedAt`) for user-visible entities that have history (orders, codes, bookings).
- Lists support pagination through `server/utils/pagination.ts` (`page`, `limit`, `maxLimit` 100) and return `PaginationMeta` in the envelope.

### 6.10 Integrations

- Wrap each third-party API in a single `server/utils/<service>.ts` or `server/modules/shared/<service>/` module.
- Without credentials in dev, a service either falls back to a dev stand-in (log the email to console, write uploads to local disk) or returns **503**. Which one is chosen per service and documented in the README. Never silently pretend a payment succeeded.
- Webhooks: verify signatures against `req.rawBody`; make handlers idempotent.

### 6.11 Logging

- Use `logger` from `server/utils/logger.ts`, never `console.log` in server code (scripts are fine).
- Log objects as metadata: `logger.error("Payout failed", { payoutId, error: err.message })`.
- Never log secrets, tokens, card data or full request bodies.

---

## 7. Cross-cutting patterns (adopt when the feature needs them)

### 7.1 Shared contract (`shared/`)

- **MUST**: every request body/query has a Zod schema in `shared/validators/<domain>.ts`, used by the server middleware **and** the client form/types. Change the shared schema; never duplicate it.
- `shared/` code must be pure. No `express`, no Prisma client, no `window`, no React.
- Logic both sides must agree on (price/refund quotes, status labels, timezone math) goes in `shared/utils/` so the UI shows exactly what the server will do.

### 7.2 Transactional side effects: outbox

Emails, push/socket notifications and third-party syncs must not fire if the transaction rolls back.

```ts
await prisma.$transaction(async (tx) => {
  const order = await tx.order.create({ data });
  await enqueueOutbox(tx, OUTBOX_TOPICS.orderPlaced, { orderId: order.id });
});
drainOutboxSoon();
```

Handlers are registered in `outbox.handlers.ts`. A relay retries pending events with a lease and an attempt cap. Don't send notifications directly inside a transaction.

### 7.3 Notifications choke point

All user-facing notifications are created in one service (`notify.service.ts`). It writes the DB row, emits the socket event and dispatches email/WhatsApp according to user preferences. New notification types are added there and to the shared type→icon map.

### 7.4 Audit log

Every admin mutation calls `recordAudit(auditActor(req), { action, entityType, entityId, before, after, metadata })`. Actions are a central `AUDIT_ACTIONS` map, not free strings. A failed audit write is logged and never breaks the request.

### 7.5 Background jobs

- One BullMQ queue per concern in `server/jobs/<name>Queue.ts`, started from `initJobs()`.
- Jobs are **no-ops without Redis**: `initJobs()` and the queue board must degrade gracefully so local dev runs without Redis.
- Jobs must be idempotent and safe to re-run (sweeps over a DB state, not "fire once" assumptions).
- Bull Board is mounted behind basic auth.

### 7.6 Realtime

- socket.io server in `server/sockets/`. The handshake is authenticated with the access token (`socket.handshake.auth.token`), and each socket joins `user:<id>` so services emit to a user, not to a socket.
- Event names are `domain:action` (`message:new`, `notification:new`).
- In-memory presence assumes a **single server instance**. Scaling out needs the Redis adapter.

### 7.7 Money (if the app handles money)

- **MUST**: money is `Decimal` in Prisma (`@db.Decimal(12, 2)`), never `Float`.
- **MUST**: all arithmetic goes through `server/utils/money.ts` (`money`, `round`, `add`, `sub`, `mul`, `percentOf`, `clampMin`, `gte`, `toNumber`, `fromJson`). Round half-up to 2 places.
- ESLint `no-restricted-syntax` rules **error** on `Math.round(x * 100) / 100` and on `Number()`/`parseFloat()` applied to money-named fields. Add the new project's money field names to that rule.
- Convert to `number` only at the DTO boundary with `toNumber()`.

### 7.8 Sensitive fields

Encrypt PII/bank details at rest with a Prisma client extension keyed by `FIELD_ENCRYPTION_KEY` (32 bytes; required in production). Reads and writes stay ordinary Prisma calls. Raw SQL bypasses it, so don't use raw SQL on those columns.

---

## 8. Client architecture

### 8.1 Entry and providers

- `main.tsx`: `createRoot`, import `index.css`, import `./i18n`.
- `App.tsx` only composes providers: `ErrorBoundary` → `QueryClientProvider` → `ThemeProvider` → `SocketProvider` → `TooltipProvider` → `Toaster` + `AppRouter`, plus a session bootstrap hook that restores the access token from the refresh cookie.

### 8.2 Routing

- `client/src/router/index.tsx` builds the table from `<audience>.routes.tsx` files (`public`, `auth`, `<audience>`...) with `useRoutes`, inside one `Suspense` with a page loader, plus a `*` NotFound.
- **MUST**: every page is lazy-loaded with `lazyWithRetry(() => import("@/pages/..."))`. It reloads once on a stale-chunk error after a deploy.
- Guards live in `router/guards/` (`protected-route`, `guest-route`, `require-permission`...). Apply a guard and the shell layout **once** on a pathless layout route; child URLs stay flat (`/admin/orders`, not `/admin/dashboard/orders`).
- Route paths live in `config/routes.ts` (`routes.adminOrders`). Don't hard-code paths in components.

### 8.3 Page folder

```
pages/<audience>/<Feature>/
  index.tsx                 page component (default export)
  api/<feature>.ts          typed API object + React Query hooks
  data.ts                   static option lists / i18n-aware option hooks
  <Something>Dialog.tsx     feature dialogs
  components.tsx            small feature-local components
```

Promote something to `client/src/components/` only when a second feature needs it.

### 8.4 API layer

- **MUST**: all HTTP goes through the shared `axiosInstance` (`config/axios.ts`). It sets the base URL and `withCredentials`, injects the bearer token, drops `Content-Type` for `FormData`, and on 401 runs a **single-flight refresh** (one promise per tab, Web Lock across tabs), then replays the request once. Auth endpoints are exempt from the replay.
- Endpoint paths are centralized in `config/endpoints.ts`, grouped per domain, with functions for ids:
  ```ts
  export const discountEndpoints = {
    base: "/admin/discount-codes",
    byId: (id: string) => `/admin/discount-codes/${id}`,
  } as const;
  ```
- Feature `api/<feature>.ts` pattern:
  ```ts
  const DISCOUNTS_KEY = ["admin-discounts"] as const;

  export const discountsApi = {
    list: async (status?: DiscountFilter): Promise<Discount[]> => {
      const { data } = await axiosInstance.get<ApiResponse<Discount[]>>(
        endpoints.discount.base,
        { params: status ? { status } : undefined }
      );
      return data.data;
    },
    create: async (input: CreateDiscountInput): Promise<Discount> => {
      const { data } = await axiosInstance.post<ApiResponse<Discount>>(
        endpoints.discount.base,
        input
      );
      return data.data;
    },
  };

  export function useDiscounts(status?: DiscountFilter) {
    return useQuery({
      queryKey: [...DISCOUNTS_KEY, "list", status ?? "all"],
      queryFn: () => discountsApi.list(status),
    });
  }

  export function useCreateDiscount() {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: discountsApi.create,
      onSuccess: () => qc.invalidateQueries({ queryKey: DISCOUNTS_KEY }),
    });
  }
  ```
- Input types come from `@shared/validators/...`. Response DTO types mirror the service's DTO.
- The client always unwraps `response.data.data`.

### 8.5 Server state and client state

- **Server data**: TanStack Query only. Don't copy query results into Zustand or `useState`.
- Query client defaults (`config/query-client.ts`): `staleTime` 60 s, `gcTime` 5 min, no refetch on window focus, refetch on reconnect, **no retry on 4xx**, up to 2 retries with backoff on 5xx/network errors, mutations never retry. A global `QueryCache.onError` toasts only 5xx/network failures that have no cached data.
- Query keys: `[<feature-key>, <sub>, ...params]`. Invalidate by the feature root key after mutations.
- **Client state**: Zustand. The auth store holds `token` (memory only, never persisted), `user`, `isAuthenticated` and `bootStatus`. Logout clears the query cache.

### 8.6 Forms

- **MUST**: forms use `react-hook-form` + `zodResolver`, wrapped in `<RHFForm form onSubmit>` with the `RHF*` field components (`RHFInput`, `RHFSelect`, `RHFDate`, `RHFPhone`, `RHFCheckbox`...). `noValidate`: Zod owns validation.
- Localized validation messages: build the schema from `t`.
  ```ts
  const makeSchema = (t: TFunction) =>
    createDiscountSchema.extend({ code: z.string().min(3, t("errors.min3")) });

  const schema = useMemo(() => makeSchema(t), [t]);
  ```
- Server errors: `const handleApiError = useApiErrorHandler();` then `handleApiError(err, { setError, fields })`. Field errors land on inputs; anything else becomes a toast. Don't write ad-hoc `catch` toasts.

### 8.7 Styling

- Tailwind v4 with **brand tokens** defined in `index.css` `@theme` (`--color-brand`, `--color-ink`, `--color-line`, `--radius-pill`, `--shadow-card`, `--font-sans`...). Use the token classes (`bg-brand`, `text-ink`, `shadow-card`), not raw hex values.
- Define either the brand tokens **or** the shadcn theme variables (`--background`, `--primary`...), and keep `components/ui/*` consistent with whichever you pick. (In Caleemi the shadcn variables are undefined, so plain shadcn defaults render unstyled.)
- `cn()` from `@/lib/utils` (clsx + tailwind-merge) for conditional classes.
- shadcn components live in `components/ui/` and are generated with `npx shadcn add`. Customize them there; ESLint ignores that folder.
- Icons: `lucide-react`.
- Mobile-first: every page must work at 360 px width. Dialogs cap at screen height and scroll.

### 8.8 i18n and RTL

- One `translation` namespace per language: `i18n/locales/en.json` and `ar.json`. **MUST**: both files keep identical key structure and identical array lengths.
- `const { t } = useTranslation();`. No user-visible hard-coded strings in components.
- The language is stored in `localStorage` (`app-lang`). The i18n layer sets `<html lang dir>`; Arabic → `dir="rtl"` and the Cairo font via `[dir="rtl"] { --font-sans: ... }`.
- **MUST**: use logical Tailwind utilities so layouts mirror: `ps-/pe-`, `ms-/me-`, `start-/end-`, `text-start`. Not `pl-/pr-`, `ml-/mr-`, `left-/right-`.
- Flip directional icons (arrows, send, chevrons) with `rtl:-scale-x-100`. Don't flip non-directional icons.
- Localized DB content arrives as pairs (`name`/`nameAr`). Pick one with `pickLang(item.name, item.nameAr, isArabic)`, which falls back to English when the Arabic value is blank.
- Select options: keep the stored value as a stable English key and translate only the label.

### 8.9 Realtime on the client

A single `SocketContext` owns the connection. It connects only when authenticated and passes `auth` as a function, so every reconnect sends the current access token, not the one it started with. Features subscribe through hooks (`useMessageSocket`, `useNotificationSocket`) that update the React Query cache. Components don't open sockets.

---

## 9. Database and migrations

- **MUST**: schema changes ship as migrations. Run `npm run db:migrate -- --name <change>` and commit `schema.prisma` and the new `prisma/migrations/<timestamp>_<change>/` folder **in the same commit**.
- Deploys run `prisma migrate deploy` only; they never diff the schema. A schema change without a migration ships nothing.
- Prisma can't express CHECK constraints or partial unique indexes. Add them by hand to the generated `migration.sql` and mirror them in `prisma/sql/02-check-constraints.sql`.
- Extensions (e.g. `pg_trgm`) go in the first migration and in `prisma/sql/01-extensions.sql`.
- Prisma does not wrap a migration in a transaction. Keep migrations small, and write data backfills so re-running them is safe.
- Never `db push` a database that tracks migrations.
- Seeds live in `prisma/seeds/` as idempotent `tsx` scripts (upsert, never blind insert).
- Index foreign keys and every column used in a list filter or sort.

---

## 10. Environment

- `.example.env` lists every variable with a safe placeholder and a one-line comment; copy it to `.env`. `.env` is gitignored.
- Minimum set: `NODE_ENV`, `APP_ENV`, `PORT`, `DATABASE_URL`, `DB_POOL_*`, `FRONTEND_URL`, `JWT_SECRET` (≥32 chars), `JWT_REFRESH_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`, `FIELD_ENCRYPTION_KEY`, `REDIS_URL` (optional), `SMTP_*`, `CLOUDINARY_*`, `VITE_API_BASE_URL`.

---

## 11. Build, CI and deploy

- `npm run build` = `tsc` → `prisma generate` → `script/build.ts`, which:
  1. runs `vite build` → `dist/public`;
  2. bundles `server/server.ts` with esbuild → `dist/index.cjs` (CJS, minified). All dependencies are external except a small allowlist, and `vite`/`server/vite.ts` are kept out of the bundle.
- Production runs `node dist/index.cjs` under PM2 (`ecosystem.config.cjs`, single fork-mode instance while presence/sockets are in-memory).
- **Branches**: `main` = production, `staging` = staging. Work on `ft/<feature>` or `fix/<topic>` branches, PR into `staging`, then promote `staging` → `main`.
- CI (`.github/workflows/`) on push to `main`/`staging`:
  - `verify`: `npm ci`, `npm run check`, `npm run lint`. Lint **errors** block the deploy.
  - `migrations`: apply `prisma/migrations` to an empty Postgres 16 service, then `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code` must be clean.
  - `deploy` (staging only, when `STAGING_SSH_DEPLOY` is `true`): SSH → checkout `staging` → `scripts/deploy.sh staging` (install, build, `prisma migrate deploy`, PM2 reload).
- Production is deployed manually and only from commits on `origin/main`.

### Commits and PRs

- Commit subjects: imperative, sentence case, no type prefix, and they describe the outcome a user or reviewer sees:
  `Show who used each discount code`, `Fix event form layout on mobile`.
- One logical change per commit. A schema change and its migration go in the same commit.
- PR description: what changed, why, how it was verified (check/lint, manual steps), and any migration or env var it needs.

---

## 12. Checklist: adding a feature end to end

1. **Contract**: add/extend `shared/validators/<domain>.ts` (schemas, `as const` value lists, inferred types).
2. **Schema**: edit `prisma/schema.prisma` → `npm run db:migrate -- --name <change>` → hand-add any CHECKs/partial indexes.
3. **Server**: create `server/modules/<audience>/<feature>/` with routes / controller / service / validators. Mount it in `server/routes/index.ts` under the right audience sub-router and permissions.
4. **Side effects**: outbox topic + handler for anything that emails/notifies/syncs; notification type in `notify.service.ts`; `recordAudit` for admin mutations.
5. **Client API**: add paths to `config/endpoints.ts`, then `pages/<audience>/<Feature>/api/<feature>.ts` with the typed API object + query/mutation hooks.
6. **Client UI**: page `index.tsx` + dialogs; `RHFForm` + shared schema; `useApiErrorHandler` for errors; brand tokens; logical RTL utilities.
7. **Route**: path in `config/routes.ts`, lazy route in `router/<audience>.routes.tsx` behind the right guard; nav link.
8. **i18n**: add keys to **both** `en.json` and `ar.json`.
9. **Env**: any new variable goes in `env.ts` (with dev default/prod requirement), `app.config.ts` and `.example.env`.
10. **Verify**: `npm run check`, `npm run lint`, run it in the browser in both languages and at mobile width.

---

## 13. Files worth copying from Caleemi as-is

These have no Caleemi business logic. Copy them, then rename the app identifiers (JWT issuer/audience, refresh lock name, logger `service`).

| Area         | Files                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Config       | `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `.editorconfig`, `.npmrc`, `.nvmrc`, `nodemon.json`, `components.json`, `.husky/pre-commit`, `prisma.config.ts`                                                                                                                                                                                                                  |
| Build / CI   | `script/build.ts`, `.github/workflows/deploy-staging.yml`, `scripts/deploy.sh`, `ecosystem.config.cjs`                                                                                                                                                                                                                                                                                                                    |
| Server core  | `server/server.ts`, `server/app.ts`, `server/vite.ts`, `server/static.ts`, `server/config/{env,app.config,cors,csp}.ts` (trim to the new env), `server/db/{prisma,index}.ts`                                                                                                                                                                                                                                              |
| Server utils | `server/utils/{ApiError,ApiResponse,logger,pagination,money,jwt,refreshTokens,mailer,storage}.ts`                                                                                                                                                                                                                                                                                                                         |
| Middlewares  | `server/middlewares/{asyncHandler,validator,errorHandler,requestId,rateLimiter,inputSanitizer,basicAuth}.ts`, `auth.ts` (keep the core, drop Caleemi roles)                                                                                                                                                                                                                                                               |
| Patterns     | `server/modules/shared/outbox/`, `server/modules/shared/audit/`, `server/jobs/{connection,board,index}.ts`                                                                                                                                                                                                                                                                                                                |
| Client core  | `client/src/{main,App}.tsx`, `config/{axios,query-client}.ts`, `lib/{utils,lazy-with-retry,apiError}.ts`, `hooks/{useApiErrorHandler,use-toast,useDebouncedValue}.ts`, `components/form/*`, `components/{error-boundary,page-loader,theme-provider}.tsx`, `i18n/index.ts`, `router/index.tsx` + `router/guards/{protected-route,guest-route,require-permission}.tsx`, `pages/shared/auth/auth.store.ts`, `types/index.ts` |
