import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { compare, hash } from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import type { Teacher } from "@/generated/prisma/client";

const SESSION_COOKIE = "class3d_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 30; // 30 ngày

function getSecretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("Thiếu biến môi trường AUTH_SECRET");
  }
  return new TextEncoder().encode(secret);
}

export function hashPassword(password: string): Promise<string> {
  return hash(password, 10);
}

export function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  return compare(password, passwordHash);
}

export async function createSession(teacherId: string): Promise<void> {
  const token = await new SignJWT({ sub: teacherId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function verifySessionToken(
  token: string,
): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

export const getCurrentTeacher = cache(async (): Promise<Teacher | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const teacherId = await verifySessionToken(token);
  if (!teacherId) return null;

  return prisma.teacher.findUnique({ where: { id: teacherId } });
});

export async function requireCurrentTeacher(): Promise<Teacher> {
  const teacher = await getCurrentTeacher();
  if (!teacher) {
    throw new AppError("UNAUTHORIZED", "Vui lòng đăng nhập để tiếp tục");
  }
  return teacher;
}

export { SESSION_COOKIE };
