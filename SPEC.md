# Mini Twitter Demo — Requirements Spec

## Goal
A single-user-at-a-time Twitter clone for demo purposes: log in with just a
username, post tweets, follow people, like tweets, and see a feed of your own +
followed users' tweets.

## Users & roles
- One role: a logged-in user. No admin, no password, no email.
- "Login" = type a username. If it exists, you become that user; if not, it's
  created. Identity is held in an **httpOnly cookie** (`uid`) read server-side.

## Data model (Prisma + SQLite)
- **User**: `id`, `username` (unique, stored lowercase, case-insensitive), `createdAt`
- **Tweet**: `id`, `content`, `authorId` → User, `createdAt`
- **Follow**: `id`, `followerId` → User, `followedId` → User, `createdAt`;
  `@@unique([followerId, followedId])`
- **Like**: `id`, `userId` → User, `tweetId` → Tweet, `createdAt`;
  `@@unique([userId, tweetId])`

Unfollow / unlike = delete the row (no soft-delete, no append-only log).

> Design note: the original draft proposed an append-only, immutable `Actions`
> table ("recreate, pick latest"). We swapped it for plain join tables — trivial
> counts, no latest-per-group queries, better fit for "demo, not to scale." The
> only thing lost is audit history, which isn't needed here.

## Functional requirements
1. **Login / logout** — find-or-create user by username, set cookie, redirect to Home. Logout clears the cookie.
2. **Compose tweet** — box on Home; posts a tweet authored by the current user.
3. **Home feed** — current user's own tweets + tweets from everyone they follow, reverse-chronological. Each item shows author (clickable → profile), content, relative time, and a like button + like count.
4. **Like / unlike** — toggle on any tweet; like count reflects total likes.
5. **Follow / unfollow** — toggle on another user's profile and in the People directory.
6. **Profile** (`/profile/<username>`) — username, follower & following counts, follow/unfollow button (hidden on own profile), and the user's own tweets (each likeable).

## Validation
- Username: 3–20 chars, `[a-z0-9_]`, case-insensitive unique. Inline error otherwise.
- Tweet: 1–280 chars, non-empty/non-whitespace. Inline error otherwise.

## Edge cases
- Can like your own tweet.
- Cannot follow yourself (no follow button on own profile).
- Duplicate follow/like are no-ops (enforced by unique constraint; toggle is idempotent).

## UX states
- Empty feed → friendly "Follow people or post something" message.
- Empty profile tweets → "No tweets yet."
- Loading and error states on mutations (inline validation errors, disabled buttons while pending).

## Assumptions
- Seed script populates a few users, tweets, follows, and likes so the demo isn't empty on first run.
- No pagination — full feed/profile lists rendered (fine at demo volume).
- Relative timestamps ("2h ago"); stored as `createdAt` DateTime.
- Follower/following are **counts only**, not clickable lists.
- Single browser session = single user; no concurrent multi-user session handling beyond the cookie.

## Out of scope
- Passwords / real auth, password reset, OAuth.
- Replies, retweets, quote tweets, media, hashtags, DMs, notifications.
- Search, infinite scroll/pagination, rate limiting, scaling concerns.
- Editing or deleting tweets.

## Definition of done
1. Can log in by username (create-on-first-use) and the session survives refresh.
2. Can post a tweet and see it appear at the top of Home.
3. From `/people`, can follow a user and their tweets then appear in the feed; unfollow removes them.
4. Can like/unlike any tweet and the count updates correctly.
5. Profile shows correct follower/following counts and the user's tweets.
6. Validation rejects bad usernames/tweets with inline errors; empty states render.

## Tech stack
Next.js (App Router) + TypeScript + Tailwind. SQLite via Prisma. See `plan.md`
for architecture and the build roadmap.