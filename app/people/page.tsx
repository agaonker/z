import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { getAllUsers } from "@/lib/db";
import FollowButton from "@/app/components/FollowButton";
import { avatarBg } from "@/lib/avatar";

export default async function PeoplePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const users = await getAllUsers(user.id);

  return (
    <main>
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-white/10 px-4 py-3">
        <h2 className="text-xl font-bold">People</h2>
      </div>
      {users.map((u) => (
        <div
          key={u.id}
          className="flex items-center justify-between px-4 py-3 border-b border-white/10 hover:bg-white/[0.03] transition-colors"
        >
          <Link href={`/profile/${u.username}`} className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center text-sm font-bold text-white"
              style={{ background: avatarBg(u.username) }}
            >
              {u.username[0].toUpperCase()}
            </div>
            <span className="font-bold text-white hover:underline truncate">
              @{u.username}
            </span>
          </Link>
          {u.id !== user.id && (
            <div className="ml-3 shrink-0">
              <FollowButton targetId={u.id} isFollowing={u.isFollowing} />
            </div>
          )}
        </div>
      ))}
    </main>
  );
}
