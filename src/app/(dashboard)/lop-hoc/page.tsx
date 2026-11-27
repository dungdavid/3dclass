import type { Metadata } from "next";
import Link from "next/link";
import { requireCurrentTeacher } from "@/lib/session";
import { listClasses } from "@/services/class.service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClassFormDialog } from "@/components/classroom/class-form-dialog";
import { DeleteClassButton } from "@/components/classroom/delete-class-button";
import { GRADE_LABELS } from "@/lib/labels";
import { Pencil, Plus, School } from "lucide-react";

export const metadata: Metadata = { title: "Lớp học của tôi — Class3D" };

export default async function ClassListPage() {
  const teacher = await requireCurrentTeacher();
  const classes = await listClasses(teacher.id);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Lớp học của tôi
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Quản lý các lớp học bạn phụ trách.
          </p>
        </div>
        <ClassFormDialog
          trigger={
            <Button>
              <Plus className="size-4" />
              Tạo lớp mới
            </Button>
          }
        />
      </div>

      {classes.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-20 text-center">
          <School className="text-muted-foreground size-10" />
          <p className="font-medium">Chưa có lớp học nào</p>
          <p className="text-muted-foreground max-w-sm text-sm">
            Tạo lớp học đầu tiên để bắt đầu quản lý học sinh và lớp học 3D.
          </p>
          <ClassFormDialog
            trigger={
              <Button className="mt-2">
                <Plus className="size-4" />
                Tạo lớp mới
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((classroom) => (
            <Card key={classroom.id} className="gap-3">
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <CardTitle>
                  <Link
                    href={`/lop-hoc/${classroom.id}`}
                    className="hover:underline"
                  >
                    {classroom.name}
                  </Link>
                </CardTitle>
                <div className="flex items-center">
                  <ClassFormDialog
                    classroom={classroom}
                    trigger={
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Chỉnh sửa lớp"
                      >
                        <Pencil className="size-4" />
                      </Button>
                    }
                  />
                  <DeleteClassButton
                    classId={classroom.id}
                    className={classroom.name}
                  />
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">
                    {GRADE_LABELS[classroom.grade]}
                  </Badge>
                  <Badge variant="outline">{classroom.schoolYear}</Badge>
                </div>
                {classroom.description && (
                  <p className="text-muted-foreground line-clamp-2 text-sm">
                    {classroom.description}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
