# Backend — SkinX Assignment

Node.js API service for the SkinX fullstack assignment. See the root `CLAUDE.md` for the full project context.

## Stack

- **Runtime:** Node.js
- **Language:** TypeScript
- **Package manager:** pnpm
- **Framework:** Express
- **ORM:** TypeORM
- **Database:** PostgreSQL
- **Auth:** Passport (verifies credentials / tokens issued to the Next.js frontend)

## Scope (from the assignment)

### Data model — based on `posts.json`

Each post has the following fields:

- **title** — Post title
- **content** — Post content in HTML format
- **postedAt** — Time when the post was created
- **postedBy** — Author of the post
- **tags** — Tags for the post (a post can have more than one tag)

### Backend requirements

- **a.** Seed data from `posts.json` into the database
- **b.** Use an ORM (TypeORM) to connect to the database, including a Data Model / Entity for the post data

### API must support

- Authentication — users must log in before accessing the system
- Listing all posts
- Fetching a single post by id (post detail)
- Filtering posts by tag

### Database

PostgreSQL.

---

## Evaluation Criteria

- **Code Quality**
- **Project Structure**
- **Design Pattern**
- **Security**
- **Performance**
