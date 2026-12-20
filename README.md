# Orbit Social

A mini social feed where people share text and photos, like, and comment. Built for the 3W Full Stack Internship assignment, with a look inspired by the TaskPlanet app.

- **Live app:** https://orbit-social-inky.vercel.app
- **API:** https://orbit-social-api-wokl.onrender.com/api/health
- **Demo login:** `demo@example.com` / `demo12345` (or sign up, it takes ten seconds)

> The API is on Render's free plan, which sleeps when idle. The first visit can take up to a minute.

<p>
  <img src="docs/feed-mobile.png" width="240" alt="Feed on a phone" />
  <img src="docs/comments-mobile.png" width="240" alt="Comments open under a post" />
  <img src="docs/likes-mobile.png" width="240" alt="List of people who liked a post" />
  <img src="docs/dark-mobile.png" width="240" alt="Feed in dark mode" />
</p>
<img src="docs/feed-desktop.png" width="740" alt="Feed on a computer" />

## Features

- Sign up and log in with email and password
- Post text, a photo, or both
- Public feed with username, content, like count and comment count. Guests can read it without an account
- Like and comment with instant updates, and see the names of everyone who did
- Filter by all posts, most liked or most commented, with infinite scroll
- Search posts and usernames
- Light and dark mode, and an emoji picker
- Profile pages, a page for each post with a shareable link, and delete for your own posts and comments
- Works from 320 px phones to wide screens, with keyboard and screen reader support

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React 19, Vite, Material UI, React Router |
| Backend | Node.js, Express 5, Mongoose, JWT, bcrypt, Zod |
| Database | MongoDB, with two collections: `users` and `posts` |
| Tests | Node test runner, Supertest, in-memory MongoDB |

## Run it locally

You need Node.js 22 or newer and a MongoDB address (Atlas or local).

```bash
# 1. Backend, on http://localhost:5000
cd backend
npm install
cp .env.example .env      # then fill in MONGODB_URI and JWT_SECRET
npm run seed              # optional sample posts and the demo account
npm run dev

# 2. Frontend, on http://localhost:5173 (in a second terminal)
cd frontend
npm install
npm run dev
```

Run the API tests with `npm test` in `backend`. The first run downloads a temporary MongoDB.

## Project structure

```
backend/
  src/config       environment variables, database connection
  src/models       User and Post schemas
  src/routes       URLs and who may call them
  src/controllers  what each request does
  src/middleware   login check, upload, rate limits, errors
  src/utils        validation, tokens, feed query
  tests            API tests
frontend/
  src/api          every call to the backend
  src/context      logged in user, short messages
  src/hooks        feed, comments and post actions
  src/components   reusable interface parts
  src/pages        one file per page
```

## API

| Method | Path | Login | Does |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | | Create an account |
| POST | `/api/auth/login` | | Log in |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/posts?sort=&username=&q=&cursor=&limit=` | | One page of the feed |
| POST | `/api/posts` | Yes | Create a post (form data: `text`, `image`) |
| GET | `/api/posts/:id` | | One post |
| DELETE | `/api/posts/:id` | Yes | Delete your post |
| GET | `/api/posts/:id/image` | | The post's photo |
| PUT, DELETE | `/api/posts/:id/like` | Yes | Like, unlike |
| GET | `/api/posts/:id/likes` | | Who liked it |
| GET | `/api/posts/:id/comments?before=&limit=` | | One page of comments |
| POST | `/api/posts/:id/comments` | Yes | Add a comment |
| DELETE | `/api/posts/:id/comments/:commentId` | Yes | Delete a comment |

## Design decisions

**Cursor pagination instead of skip and limit.** Each page asks for posts after the last one seen. MongoDB uses an index and never walks over earlier pages, and new posts do not cause repeats while someone is scrolling.

**Likes and comments live inside the post.** The assignment asks for two collections. Each like or comment is one atomic update that changes the list and its count together, so they cannot disagree even when many people tap at once. The feed only sends counts and two names, not the full lists. A MongoDB document can hold 16 MB, so a much larger app would move these into their own collections.

**Photos are stored in the post document.** Render's free disk is wiped on every restart, and a separate file service would be one more account to set up. The browser shrinks photos to 1280 px before upload, the server checks the real file type, and images are cached for a year. With heavy traffic I would move them to object storage behind a CDN.

**Search.** It looks for the typed words anywhere in a post's text or username, which reads through the posts one by one. That is fine at this size. A large app would use Atlas Search.

**Optimistic updates.** A like or comment shows immediately, then the server's answer replaces it. If the request fails, the change is undone and the comment text is given back.

**Login token in local storage.** The app and API are on different domains, where browsers often block cookies. The trade-off is that an injected script could read the token, so the app never renders raw HTML. On a shared domain I would use an httpOnly cookie.

## Deployment

1. **MongoDB Atlas:** create a free cluster and a database user. Under Network Access allow `0.0.0.0/0`, because Render's free plan has no fixed address. Copy the connection string and add the database name: `...mongodb.net/orbit?...`
2. **Render:** New > Blueprint > choose this repository. It reads `render.yaml`. Enter `MONGODB_URI`, and for `CLIENT_URL` use `http://localhost:5173` for now.
3. **Vercel:** import the repository, set Root Directory to `frontend`, and add `VITE_API_URL` with the Render address (no `/api`).
4. **Render again:** change `CLIENT_URL` to the Vercel address, so the browser is allowed to call the API.
5. **Sample posts (optional):** put the Atlas address in `backend/.env` and run `npm run seed`.
