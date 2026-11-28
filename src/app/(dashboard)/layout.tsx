import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getCurrentTeacher } from "@/lib/session";
import { DashboardNav } from "@/components/layout/dashboard-nav";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const teacher = await getCurrentTeacher();
  if (!teacher) {
    redirect("/dang-nhap");
  }

  return (
    <div className="flex flex-1 flex-col">
      <DashboardNav
        teacherName={teacher.fullName}
        teacherAvatarId={teacher.avatarId}
        teacherOutfitColor={teacher.outfitColor}
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        {children}
      </main>
    </div>
  );
}
