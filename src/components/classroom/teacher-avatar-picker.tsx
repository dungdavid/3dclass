"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { setTeacherAvatarAction } from "@/actions/avatar";
import { listAvatarPresets } from "@/lib/avatar-presets";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";

type TeacherAvatarPickerProps = {
  currentAvatarId: string;
};

export function TeacherAvatarPicker({
  currentAvatarId,
}: TeacherAvatarPickerProps) {
  const [isPending, startTransition] = useTransition();
  const presets = [
    ...listAvatarPresets("TEACHER", "MALE"),
    ...listAvatarPresets("TEACHER", "FEMALE"),
  ];

  function handleSelect(avatarId: string) {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("avatarId", avatarId);
      const result = await setTeacherAvatarAction({ status: "idle" }, formData);
      if (result.status === "error") {
        toast.error(result.message ?? "Cập nhật nhân vật thất bại");
      } else {
        toast.success("Đã cập nhật nhân vật giáo viên");
      }
    });
  }

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm">
            <User className="size-4" />
            Nhân vật của tôi
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tùy chỉnh nhân vật giáo viên</DialogTitle>
          <DialogDescription>
            Chọn nhân vật đại diện cho bạn trong lớp học 3D.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              disabled={isPending}
              onClick={() => handleSelect(preset.id)}
              className={`flex flex-col items-center gap-2 rounded-lg border p-3 text-sm transition-colors ${
                currentAvatarId === preset.id
                  ? "border-primary bg-primary/10"
                  : "hover:bg-accent"
              }`}
            >
              <span
                className="size-8 rounded-full border"
                style={{ backgroundColor: preset.outfitColor }}
              />
              {preset.label}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
