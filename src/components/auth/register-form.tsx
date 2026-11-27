"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/actions/auth";
import { initialActionState } from "@/lib/action-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";
import { FieldError } from "@/components/field-error";

export function RegisterForm() {
  const [state, formAction] = useActionState(
    registerAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="fullName">Họ và tên</Label>
        <Input id="fullName" name="fullName" autoComplete="name" required />
        <FieldError errors={state.fieldErrors?.fullName} />
      </div>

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
          autoComplete="new-password"
          required
        />
        <FieldError errors={state.fieldErrors?.password} />
      </div>

      {state.status === "error" && state.message && (
        <p className="text-destructive text-sm">{state.message}</p>
      )}

      <SubmitButton
        className="mt-2 w-full"
        pendingLabel="Đang tạo tài khoản..."
      >
        Đăng ký
      </SubmitButton>

      <p className="text-muted-foreground text-center text-sm">
        Đã có tài khoản?{" "}
        <Link href="/dang-nhap" className="text-primary font-medium underline">
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}
