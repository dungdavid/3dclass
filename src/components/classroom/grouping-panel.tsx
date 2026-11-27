"use client";

import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { shuffleGroupsAction } from "@/actions/group";
import { initialActionState } from "@/lib/action-state";
import { groupColor } from "@/lib/group-colors";
import { GENDER_LABELS } from "@/lib/labels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shuffle, Users } from "lucide-react";
import type { Gender } from "@/generated/prisma/client";

type GroupMemberView = { id: string; fullName: string; gender: Gender };
type GroupView = {
  id: string;
  name: string;
  groupIndex: number;
  members: GroupMemberView[];
};

type GroupingPanelProps = {
  classId: string;
  studentCount: number;
  groups: GroupView[];
  defaultGroupCount: number;
};

export function GroupingPanel({
  classId,
  studentCount,
  groups,
  defaultGroupCount,
}: GroupingPanelProps) {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await shuffleGroupsAction(
        classId,
        initialActionState,
        formData,
      );
      if (result.status === "error") {
        const message =
          result.message ??
          Object.values(result.fieldErrors ?? {})[0]?.[0] ??
          "Chia nhóm thất bại";
        setErrorMessage(message);
        toast.error(message);
      } else {
        toast.success("Đã chia nhóm");
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="groupCount">Số nhóm</Label>
          <Input
            id="groupCount"
            name="groupCount"
            type="number"
            min={1}
            max={Math.max(studentCount, 1)}
            defaultValue={defaultGroupCount}
            className="w-28"
            required
          />
        </div>
        <Button type="submit" disabled={isPending || studentCount === 0}>
          <Shuffle className="size-4" />
          {isPending ? "Đang chia..." : "Chia nhóm ngẫu nhiên"}
        </Button>
        {groups.length > 0 && (
          <Button
            type="submit"
            variant="outline"
            disabled={isPending || studentCount === 0}
          >
            Tạo lại
          </Button>
        )}
      </form>

      {errorMessage && (
        <p className="text-destructive text-sm">{errorMessage}</p>
      )}

      {studentCount === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-16 text-center">
          <Users className="text-muted-foreground size-10" />
          <p className="font-medium">Lớp chưa có học sinh</p>
          <p className="text-muted-foreground max-w-sm text-sm">
            Thêm học sinh vào lớp trước khi chia nhóm.
          </p>
        </div>
      ) : groups.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-16 text-center">
          <Shuffle className="text-muted-foreground size-10" />
          <p className="font-medium">Chưa chia nhóm</p>
          <p className="text-muted-foreground max-w-sm text-sm">
            Nhập số nhóm rồi nhấn &quot;Chia nhóm ngẫu nhiên&quot;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <div key={group.id} className="rounded-xl border p-4">
              <div className="mb-2 flex items-center gap-2">
                <span
                  className="size-3 rounded-full"
                  style={{
                    backgroundColor: groupColor(group.groupIndex) ?? "#999999",
                  }}
                />
                <p className="font-medium">{group.name}</p>
                <span className="text-muted-foreground text-xs">
                  ({group.members.length})
                </span>
              </div>
              <ul className="text-sm">
                {group.members.map((member) => (
                  <li key={member.id} className="text-muted-foreground">
                    {member.fullName}{" "}
                    <span className="text-xs">
                      ({GENDER_LABELS[member.gender]})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
