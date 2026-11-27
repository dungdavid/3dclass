import "server-only";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/session";
import { AppError } from "@/lib/errors";
import type { RegisterInput, LoginInput } from "@/lib/validations/auth";
import type { Teacher } from "@/generated/prisma/client";

export async function registerTeacher(input: RegisterInput): Promise<Teacher> {
  const existing = await prisma.teacher.findUnique({
    where: { email: input.email },
  });
  if (existing) {
    throw new AppError("CONFLICT", "Email này đã được đăng ký");
  }

  const passwordHash = await hashPassword(input.password);
  return prisma.teacher.create({
    data: {
      email: input.email,
      fullName: input.fullName,
      passwordHash,
    },
  });
}

export async function authenticateTeacher(
  input: LoginInput,
): Promise<Teacher> {
  const teacher = await prisma.teacher.findUnique({
    where: { email: input.email },
  });
  if (!teacher) {
    throw new AppError("UNAUTHORIZED", "Email hoặc mật khẩu không đúng");
  }

  const isValid = await verifyPassword(input.password, teacher.passwordHash);
  if (!isValid) {
    throw new AppError("UNAUTHORIZED", "Email hoặc mật khẩu không đúng");
  }

  return teacher;
}
