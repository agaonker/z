import Link from "next/link";
import RelativeTime from "./RelativeTime";
import LikeButton from "./LikeButton";
import { avatarBg } from "@/lib/avatar";

export default function ZweetCard({
  tweetId,
  author,
  content,
  createdAt,
  likeCount,
  isLiked,
}: {
  tweetId: number;
  author: string;
  content: string;
  createdAt: Date;
  likeCount: number;
  isLiked: boolean;
}) {
  return (
    <article className="flex gap-3 px-4 py-3 border-b border-white/10 hover:bg-white/[0.03] transition-colors">
      <Link href={`/profile/${author}`} className="shrink-0 mt-0.5">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
          style={{ background: avatarBg(author) }}
        >
          {author[0].toUpperCase()}
        </div>
      </Link>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-1.5">
          <Link
            href={`/profile/${author}`}
            className="font-bold text-white hover:underline text-[15px]"
          >
            @{author}
          </Link>
          <RelativeTime date={createdAt.toISOString()} />
        </div>
        <p className="mt-0.5 text-[15px] leading-snug text-white whitespace-pre-wrap break-words">
          {content}
        </p>
        <div className="mt-2">
          <LikeButton tweetId={tweetId} isLiked={isLiked} likeCount={likeCount} />
        </div>
      </div>
    </article>
  );
}
