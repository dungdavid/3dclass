import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="bg-accent/30 flex flex-1 items-center justify-center p-6">
      <div className="bg-card w-full max-w-sm rounded-2xl border p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Class3D</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Quản lý lớp học bằng mô hình 3D
          </p>
        </div>
        {children}
      </div>
    </main>
  );
}
