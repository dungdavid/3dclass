import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCurrentTeacher } from "@/lib/session";
import { requireOwnedClass } from "@/services/class.service";
import { listStudents } from "@/services/student.service";
import { AppError } from "@/lib/errors";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GRADE_LABELS } from "@/lib/labels";
import { Users } from "lucide-react";

export async function generateMetadata(
  props: PageProps<"/lop-hoc/[classId]">,
): Promise<Metadata> {
  const { classId } = await props.params;
  try {
    const teacher = await requireCurrentTeacher();
    const classroom = await requireOwnedClass(classId, teacher.id);
    return { title: `${classroom.name} — Class3D` };
  } catch {
    return { title: "Lớp học — Class3D" };
  }
}

export default async function ClassDetailPage(
  props: PageProps<"/lop-hoc/[classId]">,
) {
  const { classId } = await props.params;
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

  const students = await listStudents(classId, teacher.id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            {classroom.name}
          </h1>
          <Badge variant="secondary">{GRADE_LABELS[classroom.grade]}</Badge>
          <Badge variant="outline">{classroom.schoolYear}</Badge>
        </div>
        {classroom.description && (
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
            {classroom.description}
          </p>
        )}
      </div>

      <Card className="max-w-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="size-4" />
            Học sinh
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-3xl font-semibold">{students.length}</p>
          <Button
            nativeButton={false}
            render={
              <Link href={`/lop-hoc/${classId}/hoc-sinh`}>
                Quản lý học sinh
              </Link>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
