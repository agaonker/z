import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const usernames = ["alice", "bob", "carol"];
  const users = [];
  for (const username of usernames) {
    users.push(
      await prisma.user.upsert({ where: { username }, update: {}, create: { username } })
    );
  }

  // Idempotent tweets: skip if this author already has a tweet with the same content.
  const tweets: { authorId: number; content: string }[] = [
    { authorId: users[0].id, content: "hello from alice" },
    { authorId: users[1].id, content: "bob's first tweet" },
    { authorId: users[2].id, content: "carol says hi" },
  ];
  for (const t of tweets) {
    const exists = await prisma.tweet.findFirst({ where: t });
    if (!exists) await prisma.tweet.create({ data: t });
  }

  // alice follows bob; bob likes alice's tweet — both via idempotent unique keys.
  await prisma.follow.upsert({
    where: { followerId_followedId: { followerId: users[0].id, followedId: users[1].id } },
    update: {},
    create: { followerId: users[0].id, followedId: users[1].id },
  });
  const aliceTweet = await prisma.tweet.findFirst({ where: { authorId: users[0].id } });
  if (aliceTweet) {
    await prisma.like.upsert({
      where: { userId_tweetId: { userId: users[1].id, tweetId: aliceTweet.id } },
      update: {},
      create: { userId: users[1].id, tweetId: aliceTweet.id },
    });
  }

  console.log("Seed complete:", usernames.join(", "));
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
