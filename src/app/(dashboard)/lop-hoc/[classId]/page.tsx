import type { Metadata } from "next";
import Link from "next/link";
import { requireCurrentTeacher } from "@/lib/session";
import { requireOwnedClass } from "@/services/class.service";
import { countStudents } from "@/services/student.service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  const studentCount = await countStudents(classId, teacher.id);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="size-4" />
            Học sinh
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-3xl font-semibold">{studentCount}</p>
          <Button
            variant="outline"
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
