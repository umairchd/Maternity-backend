# Maternity Backend & Admin Panel

The API for the Maternity mobile app (`../Maternity App`) and the web admin panel, in one repo.
Follow **[CONVENTIONS.md](CONVENTIONS.md)**. This file records what is specific to Maternity, including
where it deliberately differs from the conventions.

## Scope

Built from `../Maternity App/docs/Maternity_App_MVP-Proposal.docx` (§3.2 Web Admin Panel), with the admin screens
designed after the ScreensAdmin mockups in the Maternity design-system artifact (Dashboard, Weekly content).
Everything in the proposal's _Out of Scope_ list stays out: one admin role, no targeted or scheduled pushes, no
in-app inbox, no extra languages.

## Audiences

`<audience>` is `admin | member | shared`:

| Audience | Mounted at                                     | Guard                           | Who             |
| -------- | ---------------------------------------------- | ------------------------------- | --------------- |
| `shared` | `/api/health`, `/api/auth/*`, `/api/content/*` | none (auth routes rate-limited) | anyone          |
| `member` | `/api/me/*`                                    | `authenticate, isMember`        | the mobile app  |
| `admin`  | `/api/admin/*`                                 | `authenticate, isAdmin`         | the admin panel |

- **Members' private records never reach the admin area.** Admin services read only account fields
  (name, email, phone, status, stage, dates). ESLint blocks `server/modules/admin/**` from importing
  `modules/member/records`. Keep it that way.
- Public content endpoints return only published/active rows with `Cache-Control: no-cache`: clients revalidate
  every time (a cheap 304 via ETag), so admin edits show up as soon as the app refetches.

## Auth

- Admins: `POST /auth/admin/login` → access token in memory + refresh token in the httpOnly `rt` cookie
  (path `/api/auth`, `SameSite=Strict`), as the conventions describe.
- Members (mobile): `POST /auth/signup|login` return `{ user, token, refreshToken }`; the app keeps the refresh
  token in SecureStore and sends it in the body of `/auth/refresh` and `/auth/logout`. `/auth/refresh` accepts the
  body token first, then the cookie. Rotation and reuse detection are the same for both.
- Password reset is a single-use link (`PasswordResetToken`, stored hashed, 1 h) to `/reset-password` in the admin
  SPA, which works for members too. Reset revokes every session.
- Blocking a member revokes their refresh tokens; `authenticate` rejects blocked accounts on the next request.

## Member records sync

The app is offline-first and generates its own ids (`nanoid`). Records use a composite key `(userId, id)`:

- `PUT /me/<resource>/:id` upserts (idempotent), `DELETE` is idempotent, so the app's sync queue can retry freely.
- `GET /me/records` returns everything in one snapshot for a fresh sign-in.
- Weight and baby weight keep one entry per day (a new id on the same date replaces the old one), like the app.
- Notes and taken doses are keyed by date; blank text / an empty list deletes the day.
- Appointment notes, symptom notes, daily notes and emergency contacts are encrypted at rest
  (`server/db/encryption.ts`, keyed by model + field). Only top-level rows of those models are encrypted, so never
  load them through a nested `include`.

## Push

Announcements go through the outbox (`announcement.send`) → `notify.service.ts` → `push.service.ts`, which sends every
device through FCM (firebase-admin). iOS devices must register an FCM token, not the raw APNs token, and the Apple push
key is uploaded in the Firebase console, so the backend holds no Apple credentials. Without credentials, pushes are
logged in development; in production `POST /admin/announcements` returns 503. Tokens FCM reports as invalid are deleted.
Android pushes name the app's `announcements` channel; an app without it falls back to its default channel.

## Deviations from CONVENTIONS.md (on purpose)

- **Images go to Cloudinary**, not S3 (`server/config/cloudinary.config.ts`), under public IDs `maternity/<folder>/…`.
  Without credentials they fall back to `./uploads`, except on Vercel.
- **English only.** The proposal puts multiple languages out of scope, so there is `en.json` and no `ar.json` or
  `nameAr` fields. All UI text still goes through i18next and layouts use logical (`ps-`/`me-`/`start-`) utilities,
  so adding a language later is a translation file, not a refactor.
- **No sockets, no ThemeProvider.** Nothing is realtime, and dark mode is out of scope.
- **No Redis, BullMQ or Bull Board.** The only job is the daily retention sweep: a timer in `server/jobs/index.ts`
  under PM2, `/api/cron/daily` on Vercel. Rate-limit counters are in memory, so on Vercel each instance counts on its
  own and starts from zero after a cold start.
- **The xss sanitizer strips tags instead of escaping.** The API feeds a React Native app that renders plain text,
  so escaping would show `&lt;` to members. Tags are still removed.
- **OpenAPI.** `npm run openapi` writes `docs/openapi.yaml` from the shared Zod schemas for the mobile app's RTK
  Query codegen. Its schemas describe the envelope's `data`; the app unwraps the envelope in its base query.
  Regenerate it, then copy it to `../Maternity App/api/openapi.yaml`, whenever a member-facing contract changes.

## Vercel

The production target is Vercel: `vercel.json` serves `dist/public` from the CDN and sends `/api/*` to one function
(`api/index.js` → `dist/serverless.cjs`, built from `server/serverless.ts`). PM2 still works from the same code.
`isServerless` (`server/config/platform.ts`) is fixed at build time and marks what differs:

- **No disk.** Logs go to the console only; uploads need Cloudinary (503 without it). Uploads are capped at 4 MB
  (`MAX_UPLOAD_MB`) because Vercel rejects request bodies over 4.5 MB.
- **No background timers or workers.** Work that outlives the response goes through `runInBackground`
  (`server/utils/background.ts`), never a bare `void promise`. Pending outbox events are retried by incoming traffic
  (at most once a minute per instance) and by `/api/cron/daily`, which also runs the retention sweep.
- **Database.** The API and migrations share `DATABASE_URL`, which should be a direct (non-pooled) connection. Each
  instance keeps a small, short-lived pool, and timeouts are client-side (`query_timeout`), so a pooled URL still works
  for the API.
- **Origins.** `FRONTEND_URL` and `PUBLIC_BASE_URL` default to the deployment's own Vercel URL.
- The admin panel's security headers live in `vercel.json`; keep its CSP in step with `server/config/csp.ts`.

## Commands

See CONVENTIONS.md §3. Also:

```bash
npm run openapi      # regenerate docs/openapi.yaml for the mobile app
npm run db:seed      # first admin (ADMIN_EMAIL / ADMIN_PASSWORD) + the app's starter content; idempotent
```

The dev server runs on port **5000** (API + admin SPA). The app's development default points there.

## Content seeds

`prisma/seeds/data/*.json` is the mobile app's former dummy content (weeks, tips, articles, FAQs, warning signs,
checklists, symptoms, doctors, legal text), with the app's ids so existing bookmarks and checklist ticks still match.
It is **placeholder and not medically reviewed**: the admin team replaces it before launch. Seeds only create
missing rows and never overwrite an admin's edits.
