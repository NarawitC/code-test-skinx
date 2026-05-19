# Frontend — SkinX Assignment

Next.js web app for the SkinX fullstack assignment. See the root `CLAUDE.md` for the full project context.

## Stack

- **Framework:** Next.js 16 with App Router
- **Styling:** Tailwind CSS v4
- **UI Components:** shadcn/ui (v4) with Base UI
- **Language:** TypeScript
- **Auth:** NextAuth (Auth.js) — pairs with Passport on the backend
- **Data fetching / server state:** TanStack Query (React Query)
- **State manager:** zustand 
- **Icons:** Lucide React
- **Theming:** next-themes (dark/light mode)
- **Package manager:** pnpm

## Scope (from the assignment)

### Functional requirements

- **a.** Users must log in before accessing the system
- **b.** Users can view a list of all posts
- **c.** Users can click to view post details
- **d.** The system must be able to render HTML content (the `content` field is HTML)
- **e.** Users can filter posts by tag

### Integration

- Communicate with the backend (Express + TypeORM + PostgreSQL) via API
- Auth flow goes through NextAuth on the frontend and Passport on the backend

### Post fields (from `posts.json`)

- **title** — Post title
- **content** — Post content in HTML format
- **postedAt** — Time when the post was created
- **postedBy** — Author of the post
- **tags** — Tags for the post (a post can have more than one tag)

## Code Conventions

- **File names:** kebab-case (e.g., `theme-toggle.tsx`, `particles-network.tsx`)
- **Components:** UpperCamelCase with named exports (`export function ThemeToggle`), not default exports.
- **Component location:** Page-specific components go in a `_components/` folder next to where they're used. Shared components go in the root `components/` folder.
- Use `pnpm` for all package management commands.

## Guidelines

- Use shadcn/ui components whenever possible. Install new components via `pnpm dlx shadcn@latest add <component>`.
- Support both light and dark themes. Use `next-themes` and Tailwind's `dark:` variants.

---

## Evaluation Criteria

- **Code Quality**
- **Project Structure**
- **Design Pattern**
- **Security**
- **Performance**
