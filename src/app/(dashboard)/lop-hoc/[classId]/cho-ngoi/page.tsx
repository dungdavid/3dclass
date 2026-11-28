import type { Metadata } from "next";
import { requireCurrentTeacher } from "@/lib/session";
import { getOrCreateLayout } from "@/services/layout.service";
import { getSeatingOverview } from "@/services/seat.service";
import { SeatingEditorLoader } from "@/components/scene3d/SeatingEditorLoader";
import { ClassroomLayoutDialog } from "@/components/classroom/classroom-layout-dialog";
import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";
import type { SceneData } from "@/components/scene3d/types";

export const metadata: Metadata = { title: "Sắp xếp chỗ ngồi — Class3D" };

export default async function SeatingPage(
  props: PageProps<"/lop-hoc/[classId]/cho-ngoi">,
) {
  const { classId } = await props.params;
  const teacher = await requireCurrentTeacher();

  const layout = await getOrCreateLayout(classId, teacher.id);
  const { students, assignments } = await getSeatingOverview(
    classId,
    teacher.id,
  );
  const seatByStudentId = new Map(
    assignments.map((assignment) => [assignment.studentId, assignment.seatId]),
  );

  const sceneData: SceneData = {
    classId,
    teacherName: teacher.fullName,
    teacherAvatarId: teacher.avatarId,
    teacherOutfitColor: teacher.outfitColor,
    rows: layout.rows,
    columns: layout.columns,
    seats: layout.seats.map((seat) => ({
      id: seat.id,
      row: seat.row,
      column: seat.column,
      capacity: seat.capacity,
    })),
    students: students.map((student) => ({
      id: student.id,
      fullName: student.fullName,
      gender: student.gender,
      avatarId: student.avatarId,
      outfitColor: student.outfitColor,
      seatId: seatByStudentId.get(student.id) ?? null,
      groupIndex: null,
    })),
  };

  const assignmentSignature = sceneData.students
    .map((student) => `${student.id}:${student.seatId}`)
    .join(",");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Sắp xếp chỗ ngồi
          </h2>
          <p className="text-muted-foreground text-sm">
            Nhấp chọn học sinh rồi nhấp mục tiêu để chuyển/hoán đổi. Nhớ nhấn
            Lưu để ghi vào hệ thống.
          </p>
        </div>
        <ClassroomLayoutDialog
          classId={classId}
          rows={layout.rows}
          columns={layout.columns}
          defaultCapacity={layout.defaultCapacity}
          hasAssignedSeats={assignments.length > 0}
          trigger={
            <Button variant="outline" size="sm">
              <Settings className="size-4" />
              Cấu hình lớp học
            </Button>
          }
        />
      </div>
      <SeatingEditorLoader key={assignmentSignature} sceneData={sceneData} />
    </div>
  );
}
