"use server";

import { redirect } from "next/navigation";
import { registerSchema, loginSchema } from "@/lib/validations/auth";
import { registerTeacher, authenticateTeacher } from "@/services/auth.service";
import { createSession, destroySession } from "@/lib/session";
import { AppError } from "@/lib/errors";
import {
  type ActionState,
  initialActionState,
  zodFieldErrors,
} from "@/lib/action-state";

export async function registerAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }

  try {
    const teacher = await registerTeacher(parsed.data);
    await createSession(teacher.id);
  } catch (error) {
    if (error instanceof AppError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "Đăng ký thất bại, vui lòng thử lại" };
  }

  redirect("/lop-hoc");
}

export async function loginAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }

  try {
    const teacher = await authenticateTeacher(parsed.data);
    await createSession(teacher.id);
  } catch (error) {
    if (error instanceof AppError) {
      return { status: "error", message: error.message };
    }
    return { status: "error", message: "Đăng nhập thất bại, vui lòng thử lại" };
  }

  redirect("/lop-hoc");
}

export async function logoutAction(): Promise<never> {
  await destroySession();
  redirect("/dang-nhap");
}

export { initialActionState };
