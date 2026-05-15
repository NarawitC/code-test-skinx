# Frontend — SkinX Assignment

Next.js web app for the SkinX fullstack assignment. See the root `CLAUDE.md` for the full project context.

## Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Auth:** NextAuth (Auth.js) — pairs with Passport on the backend
- **Data fetching / server state:** TanStack Query (React Query)
- **Styling / UI:** Tailwind CSS + shadcn/ui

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

---

## Evaluation Criteria

- **Code Quality**
- **Project Structure**
- **Design Pattern**
- **Security**
- **Performance**
