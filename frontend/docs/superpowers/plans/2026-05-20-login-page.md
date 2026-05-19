# Login Page + NextAuth Wiring Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a responsive Stitch-matched login page wired to the backend through Auth.js v5, with middleware that forces login before accessing the app.

**Architecture:** Auth.js v5 Credentials provider authenticates server-side against the backend `POST /auth/login` then `GET /auth/me`, storing the backend JWT inside NextAuth's httpOnly session cookie. An edge-safe `auth.config.ts` (shared with `middleware.ts`) holds callbacks/route-protection; `auth.ts` adds the Credentials provider. The login UI is a server page rendering a client form.

**Tech Stack:** Next.js 16 App Router, Auth.js v5 (`next-auth@beta`), shadcn/ui, Tailwind v4, `lucide-react`, TypeScript, pnpm.

**Verification model:** This project uses **no test runner** (per project convention). Each task verifies via `pnpm exec tsc --noEmit`, `pnpm lint`, IDE diagnostics (`mcp__ide__getDiagnostics`), and a final `pnpm build`. There are no unit-test steps.

**Note:** `frontend/docs` is gitignored; this plan and the spec are force-tracked. Source files outside `docs/` commit normally. `git` runs from the repo root `/Users/narawitc/repositories/code-test-skinx`; paths below are relative to `frontend/` unless noted.

> **Amendment (Task 6, applied during execution):** Next.js 16.1.7 deprecated the `middleware` file convention. The route guard was shipped as `proxy.ts` (default-exporting the Auth.js `auth` handler from `authConfig`) instead of `middleware.ts` — Next.js 16 rejects the destructured `export const { auth: middleware }` form. Same matcher, same behavior. Wherever Task 6 / the File Structure table says `middleware.ts`, the delivered file is `proxy.ts`.

---

## File Structure

| File | Responsibility |
|------|----------------|
| `lib/env.ts` (create) | Typed server-side env access (`API_URL`). |
| `.env.example` (create) | Documents `AUTH_SECRET`, `API_URL`. |
| `types/next-auth.d.ts` (create) | Module augmentation: `id`/`username`/`role`/`accessToken` on Session, User, JWT. |
| `auth.config.ts` (create) | Edge-safe NextAuth config: session strategy, `pages`, `jwt`/`session`/`authorized` callbacks, empty `providers`. Shared with middleware. |
| `auth.ts` (create) | Spreads `authConfig`, adds the Credentials provider with `authorize()`. Exports `handlers`, `auth`, `signIn`, `signOut`. |
| `app/api/auth/[...nextauth]/route.ts` (create) | Re-exports NextAuth GET/POST handlers. |
| `middleware.ts` (create) | NextAuth middleware built from `authConfig` + route matcher. |
| `components/brand-logo.tsx` (create) | Shared "Skin X" brand lockup, themed. |
| `app/login/_components/auth-background.tsx` (create) | Decorative warm gradient + blurred blobs, light/dark. |
| `app/login/_components/login-form.tsx` (create) | Client form: fields, show/hide, loading, error, `signIn`. |
| `app/login/page.tsx` (create) | Server page; redirects to `/` if already authed; composes background + card + form. |
| `components/ui/{input,label,card}.tsx` (generated) | shadcn primitives. |

---

## Task 1: Install dependencies and shadcn primitives

**Files:**
- Modify: `package.json`, `pnpm-lock.yaml`
- Create: `components/ui/input.tsx`, `components/ui/label.tsx`, `components/ui/card.tsx`

- [ ] **Step 1: Install Auth.js v5**

Run from `frontend/`:

```bash
pnpm add next-auth@beta
```

- [ ] **Step 2: Generate shadcn primitives**

```bash
pnpm dlx shadcn@latest add input label card
```

Accept any prompts with defaults. This writes `components/ui/input.tsx`, `components/ui/label.tsx`, `components/ui/card.tsx`.

- [ ] **Step 3: Verify install**

Run: `pnpm exec tsc --noEmit`
Expected: no errors. Confirm `next-auth` appears in `package.json` dependencies and the three `components/ui/*.tsx` files exist.

- [ ] **Step 4: Commit**

```bash
cd /Users/narawitc/repositories/code-test-skinx
git add frontend/package.json frontend/pnpm-lock.yaml frontend/components/ui/input.tsx frontend/components/ui/label.tsx frontend/components/ui/card.tsx
git commit -m "build: add next-auth and shadcn input/label/card"
```

---

## Task 2: Environment configuration

**Files:**
- Create: `lib/env.ts`
- Create: `.env.example`

- [ ] **Step 1: Create `lib/env.ts`**

```ts
const API_URL = process.env.API_URL ?? "http://localhost:3001";

/** Server-only runtime configuration. Do not import from Client Components. */
export const env = {
  /** Base URL of the backend API (Express service). */
  API_URL,
} as const;
```

- [ ] **Step 2: Create `.env.example`**

```bash
# Auth.js secret — generate with: npx auth secret
AUTH_SECRET=replace-me-with-a-long-random-string

# Backend API base URL (Express service)
API_URL=http://localhost:3001
```

- [ ] **Step 3: Create a local `.env.local` (not committed)**

```bash
cd frontend
printf 'AUTH_SECRET=%s\nAPI_URL=http://localhost:3001\n' "$(openssl rand -base64 33)" > .env.local
```

Confirm `.env.local` is git-ignored:

Run: `cd /Users/narawitc/repositories/code-test-skinx && git check-ignore frontend/.env.local`
Expected: prints the path (it is ignored).

- [ ] **Step 4: Verify**

Run: `cd frontend && pnpm exec tsc --noEmit`
Expected: no errors.

- [ ] **Step 5: Commit**

```bash
cd /Users/narawitc/repositories/code-test-skinx
git add frontend/lib/env.ts frontend/.env.example
git commit -m "feat: add env config for API_URL and AUTH_SECRET"
```

---

## Task 3: NextAuth type augmentation

**Files:**
- Create: `types/next-auth.d.ts`

- [ ] **Step 1: Create `types/next-auth.d.ts`**

```ts
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    accessToken: string;
    user: {
      id: string;
      username: string;
      role: string;
    } & DefaultSession["user"];
  }

  interface User {
    username: string;
    role: string;
    accessToken: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    username: string;
    role: string;
    accessToken: string;
  }
}
```

- [ ] **Step 2: Verify the file is in the TS project**

Run: `cd frontend && grep -n '"include"' -A4 tsconfig.json`
Expected: includes `**/*.ts` (so `types/next-auth.d.ts` is picked up). No change needed if present.

- [ ] **Step 3: Verify**

Run: `cd frontend && pnpm exec tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
cd /Users/narawitc/repositories/code-test-skinx
git add frontend/types/next-auth.d.ts
git commit -m "feat: augment next-auth types with id/username/role/accessToken"
```

---

## Task 4: Edge-safe auth config (`auth.config.ts`)

**Files:**
- Create: `auth.config.ts`

This file contains NO provider logic and NO Node-only APIs so it is safe to import into Edge middleware.

- [ ] **Step 1: Create `auth.config.ts`**

```ts
import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [], // real providers added in auth.ts (Node runtime only)
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnLogin = nextUrl.pathname.startsWith("/login");

      if (isOnLogin) {
        if (isLoggedIn) {
          return Response.redirect(new URL("/", nextUrl));
        }
        return true; // allow unauthenticated users to see the login page
      }

      return isLoggedIn; // false → redirect to pages.signIn ("/login")
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.username = user.username;
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id;
      session.user.username = token.username;
      session.user.role = token.role;
      session.accessToken = token.accessToken;
      return session;
    },
  },
} satisfies NextAuthConfig;
```

- [ ] **Step 2: Verify**

Run: `cd frontend && pnpm exec tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd /Users/narawitc/repositories/code-test-skinx
git add frontend/auth.config.ts
git commit -m "feat: add edge-safe auth config with route protection"
```

---

## Task 5: Auth instance with Credentials provider + route handler

**Files:**
- Create: `auth.ts`
- Create: `app/api/auth/[...nextauth]/route.ts`

- [ ] **Step 1: Create `auth.ts`**

```ts
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { authConfig } from "@/auth.config";
import { env } from "@/lib/env";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const username = credentials?.username;
        const password = credentials?.password;
        if (typeof username !== "string" || typeof password !== "string") {
          return null;
        }

        const loginRes = await fetch(`${env.API_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });
        if (!loginRes.ok) return null;

        const { token } = (await loginRes.json()) as { token: string };
        if (!token) return null;

        const meRes = await fetch(`${env.API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!meRes.ok) return null;

        const me = (await meRes.json()) as {
          id: number | string;
          username: string;
          role: string;
        };

        return {
          id: String(me.id),
          name: me.username,
          username: me.username,
          role: me.role,
          accessToken: token,
        };
      },
    }),
  ],
});
```

- [ ] **Step 2: Create `app/api/auth/[...nextauth]/route.ts`**

```ts
import { handlers } from "@/auth";

export const { GET, POST } = handlers;
```

- [ ] **Step 3: Verify**

Run: `cd frontend && pnpm exec tsc --noEmit && pnpm lint`
Expected: no type or lint errors.

- [ ] **Step 4: Commit**

```bash
cd /Users/narawitc/repositories/code-test-skinx
git add frontend/auth.ts "frontend/app/api/auth/[...nextauth]/route.ts"
git commit -m "feat: add credentials provider and nextauth route handler"
```

---

## Task 6: Route-protection middleware

**Files:**
- Create: `middleware.ts`

- [ ] **Step 1: Create `middleware.ts`**

```ts
import NextAuth from "next-auth";

import { authConfig } from "@/auth.config";

export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  // Run on everything except NextAuth internals, Next.js assets, and files.
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
```

- [ ] **Step 2: Verify**

Run: `cd frontend && pnpm exec tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd /Users/narawitc/repositories/code-test-skinx
git add frontend/middleware.ts
git commit -m "feat: protect routes with nextauth middleware"
```

---

## Task 7: Brand logo component

**Files:**
- Create: `components/brand-logo.tsx`

- [ ] **Step 1: Create `components/brand-logo.tsx`**

```tsx
import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

export function BrandLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-2", className)}>
      <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Sparkles className="size-4" aria-hidden />
      </span>
      <span className="text-lg font-semibold tracking-tight text-foreground">
        Skin <span className="text-primary">X</span>
      </span>
    </div>
  );
}
```

- [ ] **Step 2: Verify**

Run: `cd frontend && pnpm exec tsc --noEmit && pnpm lint`
Expected: no errors. Also run `mcp__ide__getDiagnostics` on `components/brand-logo.tsx`.

- [ ] **Step 3: Commit**

```bash
cd /Users/narawitc/repositories/code-test-skinx
git add frontend/components/brand-logo.tsx
git commit -m "feat: add Skin X brand logo component"
```

---

## Task 8: Auth background component

**Files:**
- Create: `app/login/_components/auth-background.tsx`

- [ ] **Step 1: Create `app/login/_components/auth-background.tsx`**

```tsx
export function AuthBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-accent/40 to-background" />
      <div className="absolute -left-40 -top-40 size-96 rounded-full bg-secondary/40 opacity-60 blur-[100px]" />
      <div className="absolute right-1/4 top-1/2 size-64 rounded-full bg-primary/30 opacity-40 blur-[80px]" />
    </div>
  );
}
```

- [ ] **Step 2: Verify**

Run: `cd frontend && pnpm exec tsc --noEmit`
Expected: no errors. Run `mcp__ide__getDiagnostics` on the new file.

- [ ] **Step 3: Commit**

```bash
cd /Users/narawitc/repositories/code-test-skinx
git add frontend/app/login/_components/auth-background.tsx
git commit -m "feat: add warm gradient auth background"
```

---

## Task 9: Login form (client component)

**Files:**
- Create: `app/login/_components/login-form.tsx`

- [ ] **Step 1: Create `app/login/_components/login-form.tsx`**

```tsx
"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, Loader2, Lock, LogIn, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const result = await signIn("credentials", {
      username,
      password,
      redirect: false,
    });

    if (result?.error) {
      setIsLoading(false);
      setPassword("");
      setError("Invalid username or password.");
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <div className="relative">
          <User
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            required
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isLoading}
            className="pl-9"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            className="px-9"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden />
            ) : (
              <Eye className="size-4" aria-hidden />
            )}
          </button>
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          <LogIn className="size-4" aria-hidden />
        )}
        Sign in
      </Button>
    </form>
  );
}
```

- [ ] **Step 2: Verify**

Run: `cd frontend && pnpm exec tsc --noEmit && pnpm lint`
Expected: no type or lint errors. Run `mcp__ide__getDiagnostics` on the new file.

- [ ] **Step 3: Commit**

```bash
cd /Users/narawitc/repositories/code-test-skinx
git add frontend/app/login/_components/login-form.tsx
git commit -m "feat: add login form client component"
```

---

## Task 10: Login page (server component)

**Files:**
- Create: `app/login/page.tsx`

- [ ] **Step 1: Create `app/login/page.tsx`**

```tsx
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { BrandLogo } from "@/components/brand-logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AuthBackground } from "@/app/login/_components/auth-background";
import { LoginForm } from "@/app/login/_components/login-form";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) {
    redirect("/");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center p-4">
      <AuthBackground />
      <Card className="relative z-10 w-full max-w-[420px] rounded-xl p-6 shadow-lg md:p-8">
        <CardHeader className="items-center text-center">
          <BrandLogo className="mb-4" />
          <CardTitle className="text-2xl md:text-3xl">Welcome back</CardTitle>
          <CardDescription>Sign in to access posts</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <LoginForm />
        </CardContent>
      </Card>
    </main>
  );
}
```

- [ ] **Step 2: Verify**

Run: `cd frontend && pnpm exec tsc --noEmit && pnpm lint`
Expected: no errors. Run `mcp__ide__getDiagnostics` on the new file.

- [ ] **Step 3: Commit**

```bash
cd /Users/narawitc/repositories/code-test-skinx
git add frontend/app/login/page.tsx
git commit -m "feat: add login page"
```

---

## Task 11: Full build + manual auth verification

**Files:** none (verification only)

- [ ] **Step 1: Production build**

Run: `cd frontend && pnpm build`
Expected: build succeeds with no type/lint errors; route list shows `/login`, `ƒ Middleware`, and `/api/auth/[...nextauth]`.

- [ ] **Step 2: Manual end-to-end check (requires backend running)**

Start the backend in another terminal (`cd backend && pnpm db:up && pnpm seed && pnpm dev`), then `cd frontend && pnpm dev` and verify:

1. Visit `http://localhost:3000/` while logged out → redirected to `/login`.
2. Submit a wrong password → inline "Invalid username or password." error, stays on `/login`.
3. Submit `admin` / `Admin@1234` → redirected to `/`.
4. Visit `/login` while logged in → redirected to `/`.
5. Toggle the theme → page is correct in light and dark.
6. Resize to a narrow viewport → card and spacing remain correct (mobile).
7. In devtools → Application → Cookies: the session cookie is `HttpOnly`; no backend JWT is visible in `localStorage`/`sessionStorage` or non-httpOnly cookies.

- [ ] **Step 3: Final commit (if any lockfile/build artifacts changed intentionally)**

```bash
cd /Users/narawitc/repositories/code-test-skinx
git status --short
# Commit only intended changes, e.g.:
# git add frontend/package.json frontend/pnpm-lock.yaml && git commit -m "chore: lockfile"
```

---

## Self-Review

**Spec coverage:**
- Responsive login UI matching Stitch → Tasks 7–10 (logo, background, form, page; responsive classes).
- Full NextAuth wiring / require login before access (req. 2a) → Tasks 4–6 (`authorized` callback + middleware).
- Backend `/auth/login` → `/auth/me` flow → Task 5 `authorize()`.
- JWT in httpOnly cookie, never client-exposed → Tasks 4–5 + verified in Task 11 Step 2.7.
- Already-authenticated redirect → Task 4 (`authorized`) + Task 10 (server `auth()` check).
- shadcn `input`/`label`/`card`, `lucide-react` icons → Task 1 + usage in 7/9/10.
- Env `API_URL`/`AUTH_SECRET`, `.env.example` → Task 2.
- Type augmentation → Task 3.
- Light/dark, no remember-me/forgot-password → Tasks 8–10 use theme tokens; form omits both.
- `pnpm build` + diagnostics pass → Tasks verify each step; Task 11 final build.

**Placeholder scan:** No TBD/TODO; every code step contains complete code.

**Type consistency:** `User`/`JWT`/`Session` fields (`id: string`, `username`, `role`, `accessToken`) defined in Task 3 are produced by `authorize()` in Task 5 and consumed in Task 4 callbacks consistently. `env.API_URL` (Task 2) used in Task 5. Component/import names (`BrandLogo`, `AuthBackground`, `LoginForm`, `authConfig`) match across Tasks 4–10.

No gaps found.
