"use client";

import {
  useState,
  useTransition,
  type FormEvent,
  type ReactElement,
} from "react";
import { toast } from "sonner";
import { updateLayoutAction } from "@/actions/layout";
import { initialActionState } from "@/lib/action-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type ClassroomLayoutDialogProps = {
  classId: string;
  trigger: ReactElement;
  rows: number;
  columns: number;
  defaultCapacity: number;
  hasAssignedSeats: boolean;
};

export function ClassroomLayoutDialog({
  classId,
  trigger,
  rows,
  columns,
  defaultCapacity,
  hasAssignedSeats,
}: ClassroomLayoutDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.set("gaps", "[]");
    startTransition(async () => {
      const result = await updateLayoutAction(
        classId,
        initialActionState,
        formData,
      );
      if (result.status === "error") {
        toast.error(result.message ?? "Cập nhật sơ đồ lớp học thất bại");
      } else {
        toast.success("Đã cập nhật sơ đồ lớp học");
        setOpen(false);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Cấu hình lớp học</DialogTitle>
            <DialogDescription>
              Số hàng, số cột và sức chứa mỗi bàn.
              {hasAssignedSeats && (
                <span className="text-destructive mt-1 block">
                  Lớp đã có học sinh được xếp chỗ — giảm số hàng/cột có thể
                  khiến một số học sinh mất chỗ ngồi hiện tại.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="rows">Số hàng</Label>
              <Input
                id="rows"
                name="rows"
                type="number"
                min={1}
                max={20}
                defaultValue={rows}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="columns">Số cột</Label>
              <Input
                id="columns"
                name="columns"
                type="number"
                min={1}
                max={20}
                defaultValue={columns}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="defaultCapacity">Sức chứa/bàn</Label>
              <Input
                id="defaultCapacity"
                name="defaultCapacity"
                type="number"
                min={1}
                max={4}
                defaultValue={defaultCapacity}
                required
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Đang lưu..." : "Lưu cấu hình"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
