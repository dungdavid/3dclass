"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { deleteClassAction } from "@/actions/class";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Trash2 } from "lucide-react";

type DeleteClassButtonProps = {
  classId: string;
  className: string;
};

export function DeleteClassButton({
  classId,
  className,
}: DeleteClassButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteClassAction(classId);
      if (result.status === "error") {
        toast.error(result.message ?? "Xóa lớp học thất bại");
      }
    });
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button variant="ghost" size="icon" aria-label="Xóa lớp học">
            <Trash2 className="text-destructive size-4" />
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Xóa lớp “{className}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Toàn bộ học sinh, sơ đồ chỗ ngồi và nhóm của lớp này sẽ bị xóa vĩnh
            viễn. Hành động này không thể hoàn tác.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Hủy</AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending}
            onClick={handleDelete}
            className="bg-destructive hover:bg-destructive/90 text-white"
          >
            Xóa lớp
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
