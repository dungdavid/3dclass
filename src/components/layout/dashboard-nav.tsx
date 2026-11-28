import Link from "next/link";
import { logoutAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { TeacherAvatarPicker } from "@/components/classroom/teacher-avatar-picker";
import { LogOut } from "lucide-react";

type DashboardNavProps = {
  teacherName: string;
  teacherAvatarId: string;
  teacherOutfitColor: string | null;
};

export function DashboardNav({
  teacherName,
  teacherAvatarId,
  teacherOutfitColor,
}: DashboardNavProps) {
  return (
    <header className="bg-card flex h-16 items-center justify-between border-b px-6">
      <Link href="/lop-hoc" className="text-lg font-semibold tracking-tight">
        Class3D
      </Link>
      <div className="flex items-center gap-4">
        <span className="text-muted-foreground text-sm">
          Xin chào,{" "}
          <span className="text-foreground font-medium">{teacherName}</span>
        </span>
        <TeacherAvatarPicker
          currentAvatarId={teacherAvatarId}
          currentOutfitColor={teacherOutfitColor}
        />
        <form action={logoutAction}>
          <Button type="submit" variant="ghost" size="sm">
            <LogOut className="size-4" />
            Đăng xuất
          </Button>
        </form>
      </div>
    </header>
  );
}
