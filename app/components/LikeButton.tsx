"use client";

import { useFormStatus } from "react-dom";
import { toggleLike } from "@/app/actions";

function Btn({ isLiked, likeCount }: { isLiked: boolean; likeCount: number }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`flex items-center gap-1 text-sm transition-colors disabled:opacity-50 ${
        isLiked ? "text-pink-500" : "text-neutral-500 hover:text-pink-400"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        className="w-[18px] h-[18px]"
        fill={isLiked ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
      {likeCount > 0 && <span>{likeCount}</span>}
    </button>
  );
}

export default function LikeButton({
  tweetId,
  isLiked,
  likeCount,
}: {
  tweetId: number;
  isLiked: boolean;
  likeCount: number;
}) {
  return (
    <form action={toggleLike}>
      <input type="hidden" name="tweetId" value={tweetId} />
      <Btn isLiked={isLiked} likeCount={likeCount} />
    </form>
  );
}
