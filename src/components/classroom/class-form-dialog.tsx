"use client";

import {
  useState,
  useTransition,
  type FormEvent,
  type ReactElement,
} from "react";
import { createClassAction, updateClassAction } from "@/actions/class";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/field-error";
import { GRADE_LABELS } from "@/lib/labels";
import type { Class } from "@/generated/prisma/client";
import { Loader2 } from "lucide-react";

type ClassFormDialogProps = {
  trigger: ReactElement;
  classroom?: Class;
};

export function ClassFormDialog({ trigger, classroom }: ClassFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<ActionState>(initialActionState);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = classroom
        ? await updateClassAction(classroom.id, initialActionState, formData)
        : await createClassAction(initialActionState, formData);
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
              {classroom ? "Chỉnh sửa lớp học" : "Tạo lớp học mới"}
            </DialogTitle>
            <DialogDescription>
              Nhập thông tin lớp học của bạn.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Tên lớp</Label>
            <Input
              id="name"
              name="name"
              placeholder="Ví dụ: 6A1"
              defaultValue={classroom?.name}
              required
            />
            <FieldError errors={state.fieldErrors?.name} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="grade">Khối lớp</Label>
              <Select
                name="grade"
                items={GRADE_LABELS}
                defaultValue={classroom?.grade ?? "GRADE_6"}
              >
                <SelectTrigger id="grade" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(GRADE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError errors={state.fieldErrors?.grade} />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="schoolYear">Năm học</Label>
              <Input
                id="schoolYear"
                name="schoolYear"
                placeholder="2026-2027"
                defaultValue={classroom?.schoolYear}
                required
              />
              <FieldError errors={state.fieldErrors?.schoolYear} />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Mô tả (tùy chọn)</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={classroom?.description ?? ""}
              rows={3}
            />
            <FieldError errors={state.fieldErrors?.description} />
          </div>

          {state.status === "error" && state.message && (
            <p className="text-destructive text-sm">{state.message}</p>
          )}

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="size-4 animate-spin" />}
              {isPending
                ? "Đang lưu..."
                : classroom
                  ? "Lưu thay đổi"
                  : "Tạo lớp"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
