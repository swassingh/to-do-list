# Security & Backend — Current State and Findings

This document reflects a full codebase security review and the current architecture. The original plan (security fixes + NoSQL backend) has been implemented; this rewrite focuses on **current security posture** and **remaining recommendations**.

---

## 1. Current Architecture

| Area | Implementation |
|------|-----------------|
| **Auth** | NextAuth with Google OAuth. Session JWT in HTTP-only cookie. `getSessionUserId()` used in API routes. |
| **Tasks** | MongoDB (Atlas). REST API: `GET/POST /api/tasks`, `GET/PATCH/DELETE /api/tasks/[id]`. All scoped by `userId` from session. |
| **Goals** | Client-only: `localStorage` key `daily-todo-goals`, validated with Zod on load (`parseGoalsFromStorage`). |
| **Reminder times** | `localStorage` key `daily-todo-reminder-times`; parsed with basic type checks and time regex. |
| **Validation** | Zod schemas in `lib/schemas.ts`: `taskCreateSchema`, `taskPatchSchema`, `goalSchema`; `.strict()` used. |

---

## 2. Security Issues Identified and Addressed

### 2.1 Critical — PATCH `/api/tasks/[id]` missing auth (fixed)

- **Issue:** The PATCH handler did not call `getSessionUserId()` and used an undefined `userId` in the MongoDB filter. Unauthenticated or authenticated users could have updated tasks that had no `userId` (e.g. legacy documents), and authorization was inconsistent with GET/DELETE.
- **Fix:** Added `getSessionUserId()` and 401 response at the start of PATCH; filter is now `{ id, userId }` with a defined `userId`.

### 2.2 High — Secrets and environment

| Finding | Status / Recommendation |
|--------|-------------------------|
| **NEXTAUTH_SECRET** | Required for signing JWTs. If missing, sessions are unreliable. Ensure it is set in production and development (e.g. `openssl rand -base64 32`). |
| **NEXTAUTH_URL** | Must match the app origin (e.g. `http://localhost:3001` in dev). Mismatch causes session/callback failures. |
| **MONGODB_URI, GOOGLE_* ** | Server-only; not exposed to the client. `.env` and `.env*.local` are in `.gitignore` — do not commit. |
| **No `NEXT_PUBLIC_*`** | No secrets are exposed via client-side env. |

### 2.3 High — Auth configuration

| Finding | Status / Recommendation |
|--------|-------------------------|
| **User ID in API** | `userId` is derived only from the server session (`getSessionUserId()`); never taken from the request body or query. |
| **Task scoping** | GET list, GET one, POST, PATCH, DELETE all use `userId` from session; tasks are isolated per user. |
| **Empty Google credentials** | `lib/auth.ts` uses `process.env.GOOGLE_CLIENT_ID ?? ""`. If empty, Google sign-in will fail at runtime. Consider failing fast at startup in production if these are required. |

### 2.4 Medium — Input validation and injection

| Finding | Status / Recommendation |
|--------|-------------------------|
| **Task API body** | POST and PATCH validate with `taskCreateSchema` and `taskPatchSchema` (Zod, `.strict()`). Title length capped (e.g. 2000 chars). |
| **Query params** | `status` is validated against a fixed list. `category` and `timeframe` are used as plain strings in equality filters — no user-controlled operators, so MongoDB operator injection risk is low. |
| **IDs** | Task `id` is server-generated (`crypto.randomUUID()`). `parentGoalId` and route `[id]` are validated as UUIDs in schema or used in equality only. |
| **Goals from localStorage** | `parseGoalsFromStorage()` uses Zod; invalid or malformed JSON returns `[]`; reduces prototype pollution / bad data issues. |

### 2.5 Medium — Client-side storage and trust

| Finding | Status / Recommendation |
|--------|-------------------------|
| **Goals in localStorage** | Not encrypted; any same-origin script (app, extensions) can read/write. Documented in `docs/SECURITY.md`. Do not store secrets or highly sensitive data there. |
| **Reminder times** | Stored in localStorage; parsed with type checks and time regex. No schema library; acceptable for this use case; optional improvement: Zod schema. |
| **XSS** | User content (task titles, goal titles, descriptions) is rendered as React text only. No `dangerouslySetInnerHTML` with user input. The only `dangerouslySetInnerHTML` is in `components/ui/chart.tsx` for static theme CSS (no user input). |

### 2.6 Low — Operational and hardening

| Finding | Status / Recommendation |
|--------|-------------------------|
| **TypeScript** | Build type-checking is enabled (no `ignoreBuildErrors`). |
| **API error messages** | Validation errors return generic or structured messages; avoid leaking internal details in production. |
| **Rate limiting** | Not implemented. For public or high-traffic deployment, add rate limiting (e.g. middleware or API gateway). |
| **HTTPS** | In production, use HTTPS and set `NEXTAUTH_URL` to the `https://` origin. NextAuth will use secure cookies when URL is HTTPS. |
| **CORS** | Same-origin API calls; no custom CORS needed for current SPA. |

---

## 3. Summary Table

| Severity | Item | Status |
|----------|------|--------|
| Critical | PATCH `/api/tasks/[id]` auth and `userId` | Fixed |
| High | NEXTAUTH_SECRET / NEXTAUTH_URL / env hygiene | Documented; ensure set in deployment |
| High | Auth and task scoping by `userId` | Implemented and consistent |
| Medium | Request validation (Zod, query params) | In place |
| Medium | localStorage trust model (goals, reminder times) | Documented; no secrets stored |
| Medium | XSS (no raw HTML from user input) | Good |
| Low | Rate limiting, HTTPS, error disclosure | Recommendations only |

---

## 4. Recommendations

1. **Environment**  
   Keep `.env.example` up to date (no real secrets). Use strong, unique `NEXTAUTH_SECRET` in every environment.

2. **Production**  
   Use HTTPS; set `NEXTAUTH_URL` to the production origin; add `http://localhost:*` and production callback to Google OAuth redirect URIs as needed.

3. **Goals and reminder data**  
   If goals or reminder times ever need to be sensitive or shared across devices, move them to the backend with the same auth and validation patterns as tasks.

4. **Monitoring**  
   Log 401s and validation failures (without logging request bodies or tokens) to detect abuse or misconfiguration.

5. **Dependencies**  
   Run `npm audit` (or equivalent) and keep NextAuth and MongoDB driver updated for security patches.

---

## 5. Related Docs

- **`docs/SECURITY.md`** — Short threat model for client-side storage and trust (localStorage, XSS, IDs).
- **`.env.example`** — Lists required env vars (MONGODB_URI, NEXTAUTH_*, GOOGLE_*); copy to `.env.local` and never commit secrets.

---

## 6. Original Plan Status (for reference)

- **Part 1 (Security):** Goals validated with Zod; TypeScript build checks on; SECURITY.md added. Done.
- **Part 2 (Backend):** Tasks in MongoDB; API routes with status filtering; `use-tasks` uses API; auth and `userId` scoping added. Done.
- **Auth fix during review:** PATCH `/api/tasks/[id]` was missing session check and correct `userId` filter; this has been fixed.
