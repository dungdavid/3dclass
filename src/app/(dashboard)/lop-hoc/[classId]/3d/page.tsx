import type { Metadata } from "next";
import { requireCurrentTeacher } from "@/lib/session";
import { getOrCreateLayout } from "@/services/layout.service";
import { getSeatingOverview } from "@/services/seat.service";
import { ClassroomExplorerLoader } from "@/components/scene3d/ClassroomExplorerLoader";
import type { SceneData } from "@/components/scene3d/types";

export const metadata: Metadata = { title: "Lớp học 3D — Class3D" };

export default async function Classroom3DPage(
  props: PageProps<"/lop-hoc/[classId]/3d">,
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

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Lớp học 3D</h2>
        <p className="text-muted-foreground text-sm">
          Xoay, phóng to/thu nhỏ bằng chuột. Nhấp vào học sinh để xem thông tin
          và đổi nhân vật.
        </p>
      </div>
      <ClassroomExplorerLoader sceneData={sceneData} />
    </div>
  );
}
