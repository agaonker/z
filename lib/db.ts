import { prisma } from "./prisma";

export async function getFeed(userId: number) {
  const following = await prisma.follow.findMany({
    where: { followerId: userId },
    select: { followedId: true },
  });
  const followedIds = following.map((f) => f.followedId);

  const tweets = await prisma.tweet.findMany({
    where: { authorId: { in: [userId, ...followedIds] } },
    include: {
      author: { select: { username: true } },
      _count: { select: { likes: true } },
      likes: { where: { userId }, select: { id: true } },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

  return tweets.map((t) => ({
    ...t,
    likeCount: t._count.likes,
    isLiked: t.likes.length > 0,
  }));
}

export async function getAllUsers(viewerId: number) {
  const [users, follows] = await Promise.all([
    prisma.user.findMany({ orderBy: { username: "asc" } }),
    prisma.follow.findMany({ where: { followerId: viewerId }, select: { followedId: true } }),
  ]);
  const followedSet = new Set(follows.map((f) => f.followedId));
  return users.map((u) => ({ ...u, isFollowing: followedSet.has(u.id) }));
}

export async function getProfile(username: string, viewerId: number) {
  const user = await prisma.user.findUnique({
    where: { username },
    include: {
      tweets: {
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        include: {
          _count: { select: { likes: true } },
          likes: { where: { userId: viewerId }, select: { id: true } },
        },
      },
      _count: { select: { followers: true, following: true } },
    },
  });
  if (!user) return null;

  const followRow =
    viewerId !== user.id
      ? await prisma.follow.findUnique({
          where: { followerId_followedId: { followerId: viewerId, followedId: user.id } },
        })
      : null;

  return {
    ...user,
    isFollowing: followRow !== null,
    tweets: user.tweets.map((t) => ({
      ...t,
      likeCount: t._count.likes,
      isLiked: t.likes.length > 0,
    })),
  };
}
