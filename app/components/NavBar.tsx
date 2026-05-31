import Link from "next/link";
import { logout } from "@/app/actions";
import { avatarBg } from "@/lib/avatar";

export default function NavBar({ username }: { username: string }) {
  return (
    <nav className="w-[260px] shrink-0 sticky top-0 h-screen flex flex-col px-3 py-2 overflow-y-auto">
      {/* Logo */}
      <Link
        href="/"
        className="flex items-center justify-center w-12 h-12 rounded-full hover:bg-white/10 transition-colors mb-1"
      >
        <span className="text-2xl font-black text-[#1d9bf0]">Z</span>
      </Link>

      {/* Nav links */}
      <div className="flex flex-col">
        <Link
          href="/"
          className="flex items-center gap-4 px-4 py-3 rounded-full hover:bg-white/10 transition-colors"
        >
          <span className="text-[19px] font-bold">Home</span>
        </Link>
        <Link
          href="/people"
          className="flex items-center gap-4 px-4 py-3 rounded-full hover:bg-white/10 transition-colors"
        >
          <span className="text-[19px] font-bold">People</span>
        </Link>
        <Link
          href={`/profile/${username}`}
          className="flex items-center gap-4 px-4 py-3 rounded-full hover:bg-white/10 transition-colors"
        >
          <span className="text-[19px] font-bold">Profile</span>
        </Link>
      </div>

      {/* User row + logout */}
      <div className="mt-auto">
        <form action={logout}>
          <button
            type="submit"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-full hover:bg-white/10 transition-colors group"
          >
            <div
              className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-sm font-bold text-white"
              style={{ background: avatarBg(username) }}
            >
              {username[0].toUpperCase()}
            </div>
            <div className="flex-1 text-left">
              <div className="text-sm font-bold text-white">@{username}</div>
              <div className="text-xs text-neutral-500 group-hover:text-neutral-400">
                Log out
              </div>
            </div>
          </button>
        </form>
      </div>
    </nav>
  );
}
