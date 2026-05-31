import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getFeed } from "@/lib/db";
import ComposeForm from "./ComposeForm";
import ZweetCard from "./components/TweetCard";

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const tweets = await getFeed(user.id);

  return (
    <main>
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-white/10 px-4 py-3">
        <h2 className="text-xl font-bold">Home</h2>
      </div>
      <ComposeForm username={user.username} />
      {tweets.length === 0 ? (
        <p className="px-4 py-12 text-center text-neutral-500">
          No zweets yet — post something or follow people.
        </p>
      ) : (
        tweets.map((tweet) => (
          <ZweetCard
            key={tweet.id}
            tweetId={tweet.id}
            author={tweet.author.username}
            content={tweet.content}
            createdAt={tweet.createdAt}
            likeCount={tweet.likeCount}
            isLiked={tweet.isLiked}
          />
        ))
      )}
    </main>
  );
}
