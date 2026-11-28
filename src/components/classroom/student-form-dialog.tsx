"use client";

import {
  useState,
  useTransition,
  type FormEvent,
  type ReactElement,
} from "react";
import { createStudentAction, updateStudentAction } from "@/actions/student";
import { initialActionState, type ActionState } from "@/lib/action-state";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/field-error";
import { GENDER_LABELS } from "@/lib/labels";
import type { Student } from "@/generated/prisma/client";
import { Loader2 } from "lucide-react";

type StudentFormDialogProps = {
  classId: string;
  trigger: ReactElement;
  student?: Student;
};

export function StudentFormDialog({
  classId,
  trigger,
  student,
}: StudentFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<ActionState>(initialActionState);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = student
        ? await updateStudentAction(
            classId,
            student.id,
            initialActionState,
            formData,
          )
        : await createStudentAction(classId, initialActionState, formData);
      setState(result);
      if (result.status === "success") {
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
            <DialogTitle>
              {student ? "Chỉnh sửa học sinh" : "Thêm học sinh"}
            </DialogTitle>
            <DialogDescription>Nhập thông tin học sinh.</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Label htmlFor="fullName">Họ và tên</Label>
            <Input
              id="fullName"
              name="fullName"
              defaultValue={student?.fullName}
              required
            />
            <FieldError errors={state.fieldErrors?.fullName} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="gender">Giới tính</Label>
            <Select
              name="gender"
              items={GENDER_LABELS}
              defaultValue={student?.gender ?? "MALE"}
            >
              <SelectTrigger id="gender" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(GENDER_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError errors={state.fieldErrors?.gender} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="address">Địa chỉ</Label>
            <Input
              id="address"
              name="address"
              defaultValue={student?.address ?? ""}
            />
            <FieldError errors={state.fieldErrors?.address} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="parentName">Tên phụ huynh</Label>
            <Input
              id="parentName"
              name="parentName"
              defaultValue={student?.parentName ?? ""}
            />
            <FieldError errors={state.fieldErrors?.parentName} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="parentPhone">Số điện thoại phụ huynh</Label>
            <Input
              id="parentPhone"
              name="parentPhone"
              defaultValue={student?.parentPhone ?? ""}
            />
            <FieldError errors={state.fieldErrors?.parentPhone} />
          </div>

          {state.status === "error" && state.message && (
            <p className="text-destructive text-sm">{state.message}</p>
          )}

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="size-4 animate-spin" />}
              {isPending
                ? "Đang lưu..."
                : student
                  ? "Lưu thay đổi"
                  : "Thêm học sinh"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
