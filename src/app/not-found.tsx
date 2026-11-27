import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-primary text-sm font-medium">404</p>
      <h1 className="text-2xl font-semibold tracking-tight">
        Không tìm thấy trang
      </h1>
      <p className="text-muted-foreground max-w-sm text-sm">
        Trang bạn tìm không tồn tại, hoặc bạn không có quyền truy cập nội dung
        này.
      </p>
      <Button
        nativeButton={false}
        render={<Link href="/lop-hoc">Về trang chủ</Link>}
      />
    </main>
  );
}
