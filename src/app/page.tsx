import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentTeacher } from "@/lib/session";
import { Button } from "@/components/ui/button";

export default async function HomePage() {
  const teacher = await getCurrentTeacher();
  if (teacher) {
    redirect("/lop-hoc");
  }

  return (
    <main className="from-background to-accent/40 flex flex-1 flex-col items-center justify-center gap-6 bg-gradient-to-b px-6 text-center">
      <span className="bg-primary/10 text-primary rounded-full px-4 py-1 text-sm font-medium">
        Dành cho giáo viên THCS
      </span>
      <h1 className="text-foreground max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
        Class3D — Quản lý lớp học bằng mô hình 3D
      </h1>
      <p className="text-muted-foreground max-w-xl text-lg">
        Quản lý lớp học, sắp xếp chỗ ngồi và chia nhóm học sinh một cách trực
        quan qua mô hình lớp học 3D mô phỏng không gian trường học Việt Nam.
      </p>
      <div className="flex gap-3">
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href="/dang-nhap">Đăng nhập</Link>}
        />
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href="/dang-ky">Đăng ký</Link>}
        />
      </div>
    </main>
  );
}
