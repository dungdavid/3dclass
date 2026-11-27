import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCurrentTeacher } from "@/lib/session";
import { requireOwnedClass } from "@/services/class.service";
import { listStudents } from "@/services/student.service";
import { AppError } from "@/lib/errors";
import type { Gender } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { StudentFilterBar } from "@/components/classroom/student-filter-bar";
import { StudentFormDialog } from "@/components/classroom/student-form-dialog";
import { DeleteStudentButton } from "@/components/classroom/delete-student-button";
import { GENDER_LABELS } from "@/lib/labels";
import { ArrowLeft, Pencil, Plus, Users } from "lucide-react";

export const metadata: Metadata = { title: "Danh sách học sinh — Class3D" };

const GENDER_VALUES: readonly Gender[] = ["MALE", "FEMALE"];

function isGender(value: string): value is Gender {
  return (GENDER_VALUES as readonly string[]).includes(value);
}

export default async function StudentListPage(
  props: PageProps<"/lop-hoc/[classId]/hoc-sinh">,
) {
  const { classId } = await props.params;
  const searchParams = await props.searchParams;
  const teacher = await requireCurrentTeacher();

  let classroom;
  try {
    classroom = await requireOwnedClass(classId, teacher.id);
  } catch (error) {
    if (error instanceof AppError && error.code === "NOT_FOUND") {
      notFound();
    }
    throw error;
  }

  const searchRaw = searchParams.search;
  const genderRaw = searchParams.gender;
  const search = typeof searchRaw === "string" ? searchRaw : undefined;
  const genderParam = typeof genderRaw === "string" ? genderRaw : undefined;
  const gender = genderParam && isGender(genderParam) ? genderParam : undefined;

  const students = await listStudents(classId, teacher.id, { search, gender });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href={`/lop-hoc/${classId}`}
          className="text-muted-foreground mb-2 inline-flex items-center gap-1 text-sm hover:underline"
        >
          <ArrowLeft className="size-4" />
          {classroom.name}
        </Link>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">
            Danh sách học sinh
          </h1>
          <StudentFormDialog
            classId={classId}
            trigger={
              <Button>
                <Plus className="size-4" />
                Thêm học sinh
              </Button>
            }
          />
        </div>
      </div>

      <StudentFilterBar defaultSearch={search} defaultGender={gender} />

      {students.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-20 text-center">
          <Users className="text-muted-foreground size-10" />
          <p className="font-medium">
            {search || gender
              ? "Không tìm thấy học sinh phù hợp"
              : "Chưa có học sinh nào"}
          </p>
          <p className="text-muted-foreground max-w-sm text-sm">
            {search || gender
              ? "Thử thay đổi từ khóa hoặc bộ lọc."
              : "Thêm học sinh đầu tiên vào lớp này."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Họ và tên</TableHead>
                <TableHead>Giới tính</TableHead>
                <TableHead className="w-24 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">
                    {student.fullName}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {GENDER_LABELS[student.gender]}
                    </Badge>
                  </TableCell>
                  <TableCell className="flex justify-end gap-1">
                    <StudentFormDialog
                      classId={classId}
                      student={student}
                      trigger={
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Chỉnh sửa học sinh"
                        >
                          <Pencil className="size-4" />
                        </Button>
                      }
                    />
                    <DeleteStudentButton
                      classId={classId}
                      studentId={student.id}
                      studentName={student.fullName}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
