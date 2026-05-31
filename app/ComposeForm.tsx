"use client";

import { useActionState, useRef, useEffect } from "react";
import { createZweet, type FormState } from "@/app/actions";
import { avatarBg } from "@/lib/avatar";

const initial: FormState = {};

export default function ComposeForm({ username }: { username: string }) {
  const [state, action, pending] = useActionState(createZweet, initial);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!pending && !state.error) formRef.current?.reset();
  }, [state, pending]);

  return (
    <form
      ref={formRef}
      action={action}
      className="flex gap-3 px-4 py-3 border-b border-white/10"
    >
      <div
        className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center text-sm font-bold text-white mt-0.5"
        style={{ background: avatarBg(username) }}
      >
        {username[0].toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <textarea
          name="content"
          rows={2}
          maxLength={280}
          placeholder="What's zweeting?"
          className="w-full bg-transparent text-white text-xl placeholder:text-neutral-500 resize-none outline-none pt-2"
        />
        {state.error && (
          <p className="text-sm text-red-400 mb-2">{state.error}</p>
        )}
        <div className="flex justify-end pt-2 border-t border-white/10 mt-1">
          <button
            type="submit"
            disabled={pending}
            className="bg-[#1d9bf0] hover:bg-[#1a8cd8] disabled:opacity-50 text-white font-bold px-5 py-1.5 rounded-full text-sm transition-colors"
          >
            {pending ? "Zweeting…" : "Zweet"}
          </button>
        </div>
      </div>
    </form>
  );
}
