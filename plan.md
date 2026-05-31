# Mini Twitter Demo — Engineering Plan

> Requirements live in `SPEC.md`. This is the architecture + build roadmap.
> The roadmap is executed **later** — it builds nothing on its own.

## Stack
Next.js (App Router) + TypeScript + Tailwind. Server Components for reads,
**Server Actions** for mutations. SQLite via **Prisma**. Cookie session via
`next/headers` cookies (httpOnly).

## Data model (Prisma + SQLite)
- **User**: `id`, `username` (unique, lowercase, case-insensitive), `createdAt`
- **Tweet**: `id`, `content`, `authorId` → User, `createdAt`
- **Follow**: `id`, `followerId` → User, `followedId` → User, `createdAt`; `@@unique([followerId, followedId])`
- **Like**: `id`, `userId` → User, `tweetId` → Tweet, `createdAt`; `@@unique([userId, tweetId])`

Unfollow / unlike = delete the row.

## API surface (server actions + helpers)
- `login(username)` — validate, find-or-create User, set `uid` cookie, redirect `/`.
- `logout()` — clear cookie, redirect `/login`.
- `createTweet(content)` — validate, insert Tweet for current user.
- `toggleLike(tweetId)` — toggle (see idempotency note).
- `toggleFollow(targetUserId)` — toggle; reject self (see idempotency note).

> **Toggle idempotency:** implement toggles as `deleteMany({where: <unique key>})`; if 0 rows were deleted, `create`. Swallow a unique-violation (Prisma `P2002`) on the create so a double-click can't throw. Pairs with the disable-while-pending behavior in Milestone 3.
- Read helpers (called from Server Components):
  - `getCurrentUser()` — reads `uid` cookie → User | null.
  - `getFeed(userId)` — tweets where authorId = userId OR authorId IN (followed ids), with like counts + viewer's like state, ordered by `createdAt` desc, `id` desc as tiebreaker (stable order for same-timestamp rows).
  - `getProfile(username)` — user + tweet list + follower/following counts + viewer's follow state. (Follower count = follows where `followedId` = this user; following count = follows where `followerId` = this user.)
  - `getAllUsers(viewerId)` — directory with viewer's follow state per user.

## UI / screens & flow
- `/login` — username form → `login()`. (Redirect here when no cookie.)
- `/` (Home) — compose box + feed list. Each `<TweetCard>` = author link, content, relative time, like toggle + count.
- `/people` — list of `<UserRow>` with follow/unfollow buttons.
- `/profile/[username]` — header (username, follower/following counts, follow button unless self) + the user's `<TweetCard>` list.
- Shared `<NavBar>` in the root layout (shown when logged in): links to Home, People, your own Profile, and a Logout button (`logout()`).
- Shared `<TweetCard>`, `<FollowButton>`, `<LikeButton>` client components calling server actions.

**Auth guard:** every route except `/login` requires a session — `getCurrentUser()` null → redirect to `/login`. Visiting `/login` while already logged in → redirect to `/`.

## Key decisions & tradeoffs
- **Join tables over append-only Actions** — simple counts and reads; loses audit history (not needed for demo).
- **Cookie session over localStorage** — enables server-side feed queries with the current user; survives refresh; no client must thread userId through every call.
- **Server Actions over REST routes** — less boilerplate, colocated, native to App Router.
- **Prisma over Drizzle/raw** — fastest DX for schema + migrations + typed client at this size.
- **No pagination** — deliberate; demo volume makes it noise.

## Risks & unknowns
- Case-insensitive usernames on SQLite: enforce by storing lowercase + unique index (SQLite lacks citext).
- Feed query needs viewer's like state per tweet — keep it a single query with a `_count` + `likes where userId` include to avoid N+1.
- Cookie set inside a Server Action requires the action (not a pure RSC) — login must be an action/route, not a server-component render.
- Relative timestamps ("2h ago") must be computed in a client component, not server-rendered, to avoid React hydration mismatch.

---

# Build roadmap (executed LATER)

> Each task names the test that defines "done": write it to **fail first**, then
> make it pass (red → green). Descriptions specify *what to assert*, not the code.

## Milestone 1 — Core spine: auth + tweets + feed
Capability: log in by username, post a tweet, see your own tweets in the feed.

**Verify yourself:** Run the app, go to `/login`, enter a username → land on Home. Post a tweet → it appears at the top. Refresh → still logged in, tweet still there.

1. **Scaffold + Prisma schema + migrate + seed** — schema for User/Tweet/Follow/Like; seed a few users/tweets/follows/likes.
   - *Test:* seed is idempotent via upserts (or reset-first) — running twice yields the same row counts, not duplicates; unique constraints exist on Follow and Like.
2. **Cookie session + login/logout (find-or-create)** — `login()` action + `getCurrentUser()`.
   - *Test:* new username creates exactly one user and sets the cookie; existing username reuses it (no duplicate); logout clears identity; invalid username (too short / bad chars) rejected; visiting a guarded route with no cookie redirects to `/login`, and `/login` while logged in redirects to `/`.
3. **Compose tweet** — `createTweet()` action with validation.
   - *Test:* valid content creates a tweet owned by current user; empty/whitespace and >280 chars rejected; not-logged-in rejected.
4. **Home feed (own + followed, reverse-chron)** — `getFeed()`.
   - *Test:* feed includes viewer's own + followed users' tweets, excludes non-followed, ordered newest-first.

## Milestone 2 — Social graph: follow + discovery
Capability: find people, follow them, and watch their tweets flow into your feed.

**Verify yourself:** Go to `/people`, follow a seeded user → their tweets appear in Home. Open `/profile/<that user>` → follower count incremented, button shows "Unfollow". Unfollow → tweets leave the feed.

1. **toggleFollow (unique constraint, no self-follow)** — `toggleFollow()` action.
   - *Test:* first call follows, second unfollows (idempotent); self-follow rejected; duplicate follow doesn't create a second row.
2. **People directory** (`/people`) — list all users + follow state.
   - *Test:* lists all users with correct per-row follow state for the viewer.
3. **Profile page + clickable authors** (`/profile/[username]`) — counts + follow button + author links in feed.
   - *Test:* profile shows correct follower/following counts and the user's tweets; follow button hidden on own profile; author link navigates to right profile; unknown username → not-found state.

## Milestone 3 — Likes + polish
Capability: like/unlike tweets with live counts, and graceful empty/error states.

**Verify yourself:** Like a tweet → count goes up, button shows liked; unlike → count goes down. View a fresh account's empty feed → empty-state message. Submit a bad username/tweet → inline error.

1. **toggleLike + counts** — `toggleLike()` action; like count + viewer state in feed/profile reads.
   - *Test:* like increments count and marks liked; unlike decrements and unmarks; can like own tweet; duplicate like doesn't double-count.
2. **Empty / loading / error states + inline validation** — across Home, People, Profile, login.
   - *Test:* empty feed and empty profile render their messages; mutation buttons disable while pending; validation failures surface inline without crashing.
