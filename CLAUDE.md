# SkinX Assignment — Software Engineer (Fullstack)

This repository contains the solution to the SkinX (Samawat Health) fullstack assignment. It is a monorepo with two workspaces:

- `backend/` — Node.js API service (see `backend/CLAUDE.md`)
- `frontend/` — React / Next.js web app (see `frontend/CLAUDE.md`)

The full assignment brief is in `SkinX-Assignment-Software-Engineer-Fullstack.md`.

---

## Requirements

### 1. Data source — `posts.json`

The seed file defines each post with the following fields:

- **title** — Post title
- **content** — Post content in HTML format
- **postedAt** — Time when the post was created
- **postedBy** — Author of the post
- **tags** — Tags for the post (a post can have more than one tag)

### 2. System functionality

- **a.** Users must log in before accessing the system
- **b.** Users can view a list of all posts
- **c.** Users can click to view post details
- **d.** The system must be able to render HTML content
- **e.** Users can filter posts by tag

### 3. Database

Any database may be used.

### 4. Backend service (Node.js)

- **a.** Seed data from `posts.json` into the database
- **b.** Use an ORM to connect to the database, including a Data Model / Entity for the post data

### 5. Web app (React / Next.js)

- **a.** Communicate with the backend via API
- **b.** Implement the functionality described in section 2

### 6. Submission

Submit a GitHub link or a zipped project, with documentation describing how to run it.

---

## Evaluation Criteria

- **Code Quality**
- **Project Structure**
- **Design Pattern**
- **Security**
- **Performance**
