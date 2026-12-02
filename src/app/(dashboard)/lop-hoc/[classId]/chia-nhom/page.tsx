import type { Metadata } from "next";
import { requireCurrentTeacher } from "@/lib/session";
import { getOrCreateLayout } from "@/services/layout.service";
import { getSeatingOverview } from "@/services/seat.service";
import { getGroups } from "@/services/group.service";
import { ClassroomExplorerLoader } from "@/components/scene3d/ClassroomExplorerLoader";
import { GroupingPanel } from "@/components/classroom/grouping-panel";
import type { SceneData } from "@/components/scene3d/types";

export const metadata: Metadata = { title: "Chia nhóm ngẫu nhiên — Class3D" };

export default async function GroupingPage(
  props: PageProps<"/lop-hoc/[classId]/chia-nhom">,
) {
  const { classId } = await props.params;
  const teacher = await requireCurrentTeacher();

  const [layout, { students, assignments }, groups] = await Promise.all([
    getOrCreateLayout(classId, teacher.id),
    getSeatingOverview(classId, teacher.id),
    getGroups(classId, teacher.id),
  ]);

  const seatByStudentId = new Map(
    assignments.map((assignment) => [assignment.studentId, assignment.seatId]),
  );
  const groupIndexByStudentId = new Map(
    groups.flatMap((group) =>
      group.members.map((member) => [member.studentId, group.groupIndex]),
    ),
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
      groupIndex: groupIndexByStudentId.get(student.id) ?? null,
    })),
  };

  const defaultGroupCount = Math.min(
    groups.length > 0 ? groups.length : 4,
    Math.max(students.length, 1),
  );

  const groupViews = groups.map((group) => ({
    id: group.id,
    name: group.name,
    groupIndex: group.groupIndex,
    members: group.members.map((member) => ({
      id: member.student.id,
      fullName: member.student.fullName,
      gender: member.student.gender,
    })),
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">
          Chia nhóm ngẫu nhiên
        </h2>
        <p className="text-muted-foreground text-sm">
          Học sinh được xếp tạm vào bàn theo từng khu vực nhóm để xem trực
          quan — không ghi đè sơ đồ chỗ ngồi thật đã lưu (xem lại ở mục Sắp
          xếp chỗ ngồi).
        </p>
      </div>

      <ClassroomExplorerLoader sceneData={sceneData} showGroupColors />

      <GroupingPanel
        classId={classId}
        studentCount={students.length}
        groups={groupViews}
        defaultGroupCount={defaultGroupCount}
      />
    </div>
  );
}
