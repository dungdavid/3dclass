"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { deleteStudentAction } from "@/actions/student";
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

type DeleteStudentButtonProps = {
  classId: string;
  studentId: string;
  studentName: string;
};

export function DeleteStudentButton({
  classId,
  studentId,
  studentName,
}: DeleteStudentButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteStudentAction(classId, studentId);
      if (result.status === "error") {
        toast.error(result.message ?? "Xóa học sinh thất bại");
      } else {
        toast.success("Đã xóa học sinh");
      }
    });
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button variant="ghost" size="icon" aria-label="Xóa học sinh">
            <Trash2 className="text-destructive size-4" />
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Xóa học sinh “{studentName}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Học sinh sẽ bị xóa khỏi lớp, bao gồm cả chỗ ngồi và nhóm hiện tại
            (nếu có). Hành động này không thể hoàn tác.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Hủy</AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending}
            onClick={handleDelete}
            className="bg-destructive hover:bg-destructive/90 text-white"
          >
            Xóa học sinh
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
