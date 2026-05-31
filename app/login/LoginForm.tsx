"use client";

import { useActionState } from "react";
import { login, type FormState } from "@/app/actions";

const initial: FormState = {};

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, initial);

  return (
    <form action={action} className="flex flex-col gap-3">
      <input
        name="username"
        autoFocus
        autoComplete="off"
        placeholder="Username"
        className="rounded-full border border-white/20 bg-transparent px-5 py-3 text-white placeholder:text-neutral-500 outline-none focus:border-[#1d9bf0] transition-colors"
      />
      {state.error && (
        <p className="text-sm text-red-400 px-1">{state.error}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-white text-black font-bold px-5 py-3 hover:bg-neutral-100 disabled:opacity-50 transition-colors"
      >
        {pending ? "Signing in…" : "Continue"}
      </button>
    </form>
  );
}
