# Mini-Z

A Twitter/X-style microblogging demo built with Next.js 16, Prisma, and Tailwind CSS. No external auth service — just a username and a cookie.

## Features

### Auth
Username-only login. Enter any handle, get a session. Same handle = same account (upsert). Persisted via an httpOnly cookie — no passwords, no OAuth.

### Zweets (posts)
- Compose up to 280 characters from the home feed
- Inline validation with error message
- Feed shows your own posts + everyone you follow, newest first
- Relative timestamps: "just now", "1 min ago", "2 hours ago", "1 day ago", "3 months ago" — computed client-side, ticking every minute

### Follow / Unfollow
- **People** page lists every user with their follow state
- One click to follow or unfollow — button updates instantly, disabled while pending
- Following/Followers counts live on every profile

### Likes
- Heart button on every post — outline when unliked, filled pink when liked
- Like count shown only when > 0
- You can like your own posts
- Duplicate likes are idempotent (no double-counts)

### Profiles
- `/profile/:username` — large colored avatar, Following · Followers counts, Follow button (hidden on your own profile)
- Full post history newest-first
- Empty state when the user has no posts yet

## Screenshots

### Login
![Login page](docs/screenshots/login.png)

### Home Feed
![Home feed with multiple users](docs/screenshots/home-feed.png)

### Liking posts — filled heart + count when liked
![Post with like active](docs/screenshots/home-liked.png)

![Feed with liked and unliked posts](docs/screenshots/home-mixed.png)

### People — fresh user, no follows yet
![People page fresh user](docs/screenshots/people-fresh.png)

### People — after following several users
![People page with mix of Follow and Unfollow](docs/screenshots/people-following.png)

### Profile with posts and like counts
![Alice's profile with 3 zweets](docs/screenshots/profile.png)

### Profile — empty state
![Profile with no posts yet](docs/screenshots/profile-empty.png)

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16.2 (App Router, Server Components, Server Actions) |
| Database | SQLite via Prisma ORM |
| Styling | Tailwind CSS v4 |
| Auth | httpOnly cookie (`uid`) |
| Runtime | Node.js |

## Data model

```
User      id, username (unique), createdAt
Tweet     id, content, authorId → User, createdAt
Follow    followerId → User, followedId → User  [unique pair]
Like      userId → User, tweetId → Tweet        [unique pair]
```

## Running locally

```bash
npm install
npx prisma migrate dev
npx prisma db seed     # seeds alice, bob, carol with sample data
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), enter any username, and start zweeting.

## Project structure

```
app/
  page.tsx                   # Home feed
  actions.ts                 # Server Actions: login, logout, createZweet, toggleFollow, toggleLike
  ComposeForm.tsx             # Compose box (client)
  components/
    NavBar.tsx               # Left sidebar: Z logo, nav links, user + logout
    TweetCard.tsx            # Post card with avatar, relative time, like button
    LikeButton.tsx           # Client component — useFormStatus for pending state
    FollowButton.tsx         # Client component — useFormStatus for pending state
    RelativeTime.tsx         # Client component, updates every 60s
  login/page.tsx             # Login page
  people/page.tsx            # People directory
  profile/[username]/        # Profile page (params is a Promise in Next.js 16)
lib/
  db.ts                      # getFeed, getAllUsers, getProfile
  session.ts                 # getCurrentUser, setSession, clearSession
  validation.ts              # validateUsername, validateZweet
  avatar.ts                  # Deterministic avatar color by username initial
prisma/
  schema.prisma
  seed.ts
```
