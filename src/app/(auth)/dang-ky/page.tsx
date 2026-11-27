import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentTeacher } from "@/lib/session";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Đăng ký — Class3D" };

export default async function RegisterPage() {
  const teacher = await getCurrentTeacher();
  if (teacher) {
    redirect("/lop-hoc");
  }

  return <RegisterForm />;
}
