import { cookies } from "next/headers";
import { prisma } from "./prisma";

const COOKIE = "uid";

export async function getCurrentUser() {
  const store = await cookies();
  const raw = store.get(COOKIE)?.value;
  if (!raw) return null;
  const id = Number(raw);
  if (!Number.isInteger(id)) return null;
  return prisma.user.findUnique({ where: { id } });
}

export async function setSession(userId: number) {
  const store = await cookies();
  store.set(COOKIE, String(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(COOKIE);
}
