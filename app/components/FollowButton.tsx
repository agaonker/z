"use client";

import { useFormStatus } from "react-dom";
import { toggleFollow } from "@/app/actions";

function Btn({ isFollowing }: { isFollowing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`px-4 py-1.5 rounded-full text-sm font-bold transition-colors disabled:opacity-50 ${
        isFollowing
          ? "bg-white text-black hover:bg-red-100 hover:text-red-600 hover:border-red-200 border border-white"
          : "border border-white text-white hover:bg-white/10"
      }`}
    >
      {isFollowing ? "Unfollow" : "Follow"}
    </button>
  );
}

export default function FollowButton({
  targetId,
  isFollowing,
}: {
  targetId: number;
  isFollowing: boolean;
}) {
  return (
    <form action={toggleFollow}>
      <input type="hidden" name="targetUserId" value={targetId} />
      <Btn isFollowing={isFollowing} />
    </form>
  );
}
