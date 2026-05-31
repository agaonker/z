"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, setSession, clearSession } from "@/lib/session";
import { normalizeUsername, validateUsername, validateZweet } from "@/lib/validation";

export type FormState = { error?: string };

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const username = normalizeUsername(String(formData.get("username") ?? ""));
  const err = validateUsername(username);
  if (err) return { error: err };

  const user = await prisma.user.upsert({
    where: { username },
    update: {},
    create: { username },
  });
  await setSession(user.id);
  redirect("/");
}

export async function logout() {
  await clearSession();
  redirect("/login");
}

export async function toggleFollow(formData: FormData) {
  const targetUserId = Number(formData.get("targetUserId"));
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!targetUserId || user.id === targetUserId) return;

  const deleted = await prisma.follow.deleteMany({
    where: { followerId: user.id, followedId: targetUserId },
  });

  if (deleted.count === 0) {
    try {
      await prisma.follow.create({ data: { followerId: user.id, followedId: targetUserId } });
    } catch (e: unknown) {
      if ((e as { code?: string }).code !== "P2002") throw e;
    }
  }

  revalidatePath("/", "layout");
}

export async function toggleLike(formData: FormData) {
  const tweetId = Number(formData.get("tweetId"));
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!tweetId) return;

  const deleted = await prisma.like.deleteMany({
    where: { userId: user.id, tweetId },
  });

  if (deleted.count === 0) {
    try {
      await prisma.like.create({ data: { userId: user.id, tweetId } });
    } catch (e: unknown) {
      if ((e as { code?: string }).code !== "P2002") throw e;
    }
  }

  revalidatePath("/", "layout");
}

export async function createZweet(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const content = String(formData.get("content") ?? "");
  const err = validateZweet(content);
  if (err) return { error: err };

  await prisma.tweet.create({ data: { content: content.trim(), authorId: user.id } });
  revalidatePath("/");
  return {};
}
