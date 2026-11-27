"use client";

import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function StudentListError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-20 text-center">
      <AlertTriangle className="text-destructive size-10" />
      <p className="font-medium">Không thể tải danh sách học sinh</p>
      <p className="text-muted-foreground max-w-sm text-sm">
        Đã có lỗi xảy ra. Vui lòng thử lại.
      </p>
      <Button onClick={reset} className="mt-2">
        Thử lại
      </Button>
    </div>
  );
}
