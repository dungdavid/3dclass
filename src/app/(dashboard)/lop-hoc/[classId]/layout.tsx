import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { requireCurrentTeacher } from "@/lib/session";
import { requireOwnedClass } from "@/services/class.service";
import { AppError } from "@/lib/errors";
import { Badge } from "@/components/ui/badge";
import { ClassTabs } from "@/components/layout/class-tabs";
import { GRADE_LABELS } from "@/lib/labels";

export default async function ClassLayout(props: {
  children: ReactNode;
  params: Promise<{ classId: string }>;
}) {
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
      <ClassTabs classId={classId} />
      {props.children}
    </div>
  );
}
