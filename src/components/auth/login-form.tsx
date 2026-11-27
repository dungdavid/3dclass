"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/actions/auth";
import { initialActionState } from "@/lib/action-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";
import { FieldError } from "@/components/field-error";

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initialActionState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <FieldError errors={state.fieldErrors?.email} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Mật khẩu</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <FieldError errors={state.fieldErrors?.password} />
      </div>

      {state.status === "error" && state.message && (
        <p className="text-destructive text-sm">{state.message}</p>
      )}

      <SubmitButton className="mt-2 w-full" pendingLabel="Đang đăng nhập...">
        Đăng nhập
      </SubmitButton>

      <p className="text-muted-foreground text-center text-sm">
        Chưa có tài khoản?{" "}
        <Link href="/dang-ky" className="text-primary font-medium underline">
          Đăng ký
        </Link>
      </p>
    </form>
  );
}
