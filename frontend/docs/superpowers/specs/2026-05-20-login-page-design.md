# Login Page + NextAuth Wiring — Design Spec

**Date:** 2026-05-20
**Workspace:** `frontend/`
**Status:** Approved (design), implemented

> **Amendment (implementation):** Next.js 16.1.7 deprecated the `middleware`
> file convention in favor of `proxy`. The route-protection layer is
> implemented as `proxy.ts` (default-exporting the Auth.js `auth` handler)
> instead of `middleware.ts`. Behavior is unchanged. Next.js 16 `proxy` runs
> on the Node.js runtime (edge unsupported), so the edge-safe `auth.config.ts`
> split is no longer strictly required but is kept to keep the proxy bundle
> free of the Node-only Credentials provider. Read "`middleware.ts`" below as
> "`proxy.ts`".

## Goal

Implement the login experience for the SkinX assignment:

- A responsive login page (desktop + mobile) matching the Google Stitch
  "Skin x" design.
- Full NextAuth (Auth.js v5) wiring against the existing backend so that
  users must log in before accessing the system (assignment requirement 2a).

## Context

- **Frontend:** Next.js 16 App Router, shadcn/ui (`base-nova`), Tailwind v4,
  light/dark via `next-themes`. The theme tokens already encode the warm
  terracotta "Warm Editorial" palette. Only the `button` shadcn component is
  installed; no auth/data libraries yet.
- **Backend contract** (Express + TypeORM + Passport-JWT, runs on `:3001`):
  - `POST /auth/login` — body `{ username, password }` → `200 { token }`
    (JWT string). Invalid credentials → `401`.
  - `GET /auth/me` — `Authorization: Bearer <token>` → `{ id, username, role }`.
  - Seeded admin: `admin` / `Admin@1234`.
- `frontend/CLAUDE.md` mandates **NextAuth (Auth.js)** as the auth layer.
- Reference design downloaded to `/tmp/stitch-login-desktop.html` and
  `/tmp/stitch-login-desktop-full.jpg` (not committed; reference only).

## Chosen Approach

**Auth.js v5 (`next-auth@beta`), Credentials provider, JWT session strategy.**

The Credentials `authorize()` callback calls the backend `POST /auth/login`
server-side. The returned backend JWT is stored inside NextAuth's own
encrypted, httpOnly session cookie — it is never exposed to client JavaScript.
`middleware.ts` redirects unauthenticated requests to `/login`.

Rejected alternatives:

- **Custom cookie + middleware auth** — contradicts the mandated NextAuth
  stack and reinvents session handling. Worse for the Design Pattern /
  Security evaluation criteria.
- **NextAuth database sessions** — pointless; the backend is stateless JWT
  and there is no frontend session store.

## Architecture

### Routing & Protection

| Path                                   | Type             | Behavior                                                                                                                            |
| -------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `app/login/page.tsx`                   | Server Component | Renders the login UI shell. If the user is already authenticated, redirect to `/`.                                                  |
| `app/login/_components/login-form.tsx` | Client Component | The interactive form; calls `signIn("credentials", …)`.                                                                             |
| `middleware.ts`                        | Middleware       | Protects all routes except `/login`, NextAuth internals (`/api/auth/*`), and static assets. Unauthenticated → redirect to `/login`. |

One **responsive** page serves both desktop and mobile. The two Stitch
screens are the same design at different viewport widths; this is implemented
with Tailwind responsive utilities, not two separate routes.

### Auth Layer

- **`auth.ts`** (workspace root) — NextAuth config:
  - Credentials provider with `username` + `password` fields.
  - `authorize()`: `POST {API_URL}/auth/login`. The login response contains
    only `{ token }`, so on `200` call `GET {API_URL}/auth/me` with
    `Authorization: Bearer <token>` to obtain `{ id, username, role }`.
    Return a user object carrying the backend `token` plus that identity.
    On `401` (or any non-OK response), return `null` so NextAuth surfaces a
    `CredentialsSignin` error.
  - `session: { strategy: "jwt" }`.
  - `callbacks.jwt`: persist `token`, `username`, `role`, `id` into the
    NextAuth token on sign-in.
  - `callbacks.session`: expose `user.id`, `user.username`, `user.role`, and
    the backend `accessToken` on the session.
  - `pages: { signIn: "/login" }`.
- **`app/api/auth/[...nextauth]/route.ts`** — exports the NextAuth handlers.
- **`middleware.ts`** — exports NextAuth's `auth` middleware with the matcher
  described above.
- **`types/next-auth.d.ts`** — module augmentation for `Session`, `User`,
  and `JWT` (adds `id`, `username`, `role`, `accessToken`).

### Configuration

- **`lib/env.ts`** — typed access to:
  - `API_URL` (server-only; default `http://localhost:3001`).
  - `AUTH_SECRET` (required; used by NextAuth).
- **`.env.example`** (frontend) — documents `AUTH_SECRET` and `API_URL`.

### Login UI

`app/login/_components/login-form.tsx` (client component):

- Centered card: `w-full max-w-[420px]`, `rounded-xl`, soft shadow, border,
  padding `p-6 md:p-8`.
- Background: warm gradient with blurred color blobs adapted from the Stitch
  design, mapped to existing theme tokens; works in light and dark mode.
- Content: brand lockup → "Welcome back" (responsive heading sizes) →
  "Sign in to access posts" subtitle.
- Username field with a leading user icon.
- Password field with a leading lock icon and a trailing show/hide toggle
  button (`type` swaps between `password` and `text`).
- Full-width primary "Sign in" button with a loading/disabled state while
  the request is in flight.
- Inline error message region shown when `signIn` returns an error
  (e.g. invalid credentials).
- No "remember me" and no "forgot password" — both absent from the Stitch
  design (YAGNI).
- shadcn components to add via `pnpm dlx shadcn@latest add`: `input`,
  `label`, `card`. Icons from `lucide-react`.

### Form Submission Flow

1. User submits → client component sets loading state.
2. Call `signIn("credentials", { username, password, redirect: false })`.
3. On success: `router.push("/")` (or the `callbackUrl` query param if
   present) and refresh.
4. On failure: clear loading, show the inline invalid-credentials error;
   keep the entered username, clear the password.

## Dependencies to Add

- `next-auth@beta` (Auth.js v5).
- shadcn components: `input`, `label`, `card` (generated into
  `components/ui/`).

No state-management or data-fetching libraries are introduced by this work
(`zustand` / TanStack Query belong to the posts feature, out of scope here).

## Out of Scope

- The posts list and post-detail pages (only the post-login redirect target
  is referenced, not its content).
- Logout UI, registration, password reset, "remember me".
- Backend changes (the contract already exists).

## Success Criteria

- Visiting any protected route while unauthenticated redirects to `/login`.
- Logging in with `admin` / `Admin@1234` against the running backend
  authenticates and lands on `/`.
- Invalid credentials show an inline error without leaving the page.
- The page matches the Stitch design and is visually correct on both
  desktop and mobile widths, in light and dark themes.
- The backend JWT is never present in client-accessible JavaScript or
  non-httpOnly storage.
- `pnpm build` and IDE diagnostics pass with no type or lint errors.

## Conventions

- File names kebab-case; components UpperCamelCase named exports.
- Page-specific components in `app/login/_components/`.
- Use shadcn/ui components; support light and dark themes via Tailwind
  `dark:` variants and existing CSS tokens.
