"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { setTeacherAvatarAction } from "@/actions/avatar";
import { findAvatarPreset, listAvatarPresets } from "@/lib/avatar-presets";
import { ColorSwatchPicker } from "@/components/classroom/color-swatch-picker";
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
  currentOutfitColor: string | null;
};

export function TeacherAvatarPicker({
  currentAvatarId,
  currentOutfitColor,
}: TeacherAvatarPickerProps) {
  const [isPending, startTransition] = useTransition();
  const presets = [
    ...listAvatarPresets("TEACHER", "MALE"),
    ...listAvatarPresets("TEACHER", "FEMALE"),
  ];

  function submitChange(avatarId: string, outfitColor?: string) {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("avatarId", avatarId);
      if (outfitColor !== undefined) formData.set("outfitColor", outfitColor);
      const result = await setTeacherAvatarAction({ status: "idle" }, formData);
      if (result.status === "error") {
        toast.error(result.message ?? "Cập nhật nhân vật thất bại");
      } else {
        toast.success("Đã cập nhật nhân vật giáo viên");
      }
    });
  }

  const defaultColor =
    findAvatarPreset(currentAvatarId)?.outfitColor ?? "#000000";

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
              onClick={() => submitChange(preset.id)}
              className={`flex flex-col items-center gap-2 rounded-lg border p-3 text-sm transition-colors ${
                currentAvatarId === preset.id
                  ? "border-primary bg-primary/10"
                  : "hover:bg-accent"
              }`}
            >
              <span
                className="size-8 rounded-full border"
                style={{
                  backgroundColor:
                    currentAvatarId === preset.id && currentOutfitColor
                      ? currentOutfitColor
                      : preset.outfitColor,
                }}
              />
              {preset.label}
            </button>
          ))}
        </div>

        <ColorSwatchPicker
          disabled={isPending}
          isCustom={currentOutfitColor !== null}
          currentColor={currentOutfitColor ?? defaultColor}
          onSelect={(color) => submitChange(currentAvatarId, color)}
          onReset={() => submitChange(currentAvatarId, "")}
        />
      </DialogContent>
    </Dialog>
  );
}
