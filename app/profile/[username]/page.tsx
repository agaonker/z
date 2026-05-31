import { redirect, notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getProfile } from "@/lib/db";
import ZweetCard from "@/app/components/TweetCard";
import FollowButton from "@/app/components/FollowButton";
import { avatarBg } from "@/lib/avatar";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = await getProfile(username, user.id);
  if (!profile) notFound();

  const isSelf = user.id === profile.id;

  return (
    <main>
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-white/10 px-4 py-3">
        <h2 className="text-xl font-bold">@{profile.username}</h2>
        <p className="text-xs text-neutral-500">{profile.tweets.length} Zweets</p>
      </div>

      {/* Profile header */}
      <div className="px-4 pt-6 pb-4 border-b border-white/10">
        <div className="flex items-start justify-between mb-4">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-black text-white"
            style={{ background: avatarBg(profile.username) }}
          >
            {profile.username[0].toUpperCase()}
          </div>
          {!isSelf && (
            <FollowButton targetId={profile.id} isFollowing={profile.isFollowing} />
          )}
        </div>
        <h1 className="text-xl font-bold text-white">@{profile.username}</h1>
        <div className="flex gap-5 mt-2 text-sm">
          <span>
            <span className="font-bold text-white">{profile._count.following}</span>
            <span className="text-neutral-500"> Following</span>
          </span>
          <span>
            <span className="font-bold text-white">{profile._count.followers}</span>
            <span className="text-neutral-500"> Followers</span>
          </span>
        </div>
      </div>

      {/* Tweets */}
      {profile.tweets.length === 0 ? (
        <p className="px-4 py-12 text-center text-neutral-500">No zweets yet.</p>
      ) : (
        profile.tweets.map((tweet) => (
          <ZweetCard
            key={tweet.id}
            tweetId={tweet.id}
            author={profile.username}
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
