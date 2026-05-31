import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/");

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-[#1d9bf0] text-5xl font-black mb-10 text-center">Z</div>
        <h1 className="text-3xl font-bold text-white mb-2">Happening now</h1>
        <p className="text-neutral-500 mb-8">Sign in to Mini-Z.</p>
        <LoginForm />
      </div>
    </div>
  );
}
