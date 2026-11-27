import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Đăng nhập — Class3D" };

export default function LoginPage() {
  return <LoginForm />;
}
