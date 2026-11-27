import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentTeacher } from "@/lib/session";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Đăng nhập — Class3D" };

export default async function LoginPage() {
  const teacher = await getCurrentTeacher();
  if (teacher) {
    redirect("/lop-hoc");
  }

  return <LoginForm />;
}
