import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

type StudentPaginationProps = {
  pathname: string;
  searchParams: Record<string, string | undefined>;
  page: number;
  totalPages: number;
  total: number;
};

function buildHref(
  pathname: string,
  searchParams: Record<string, string | undefined>,
  page: number,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value) params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function StudentPagination({
  pathname,
  searchParams,
  page,
  totalPages,
  total,
}: StudentPaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between">
      <p className="text-muted-foreground text-sm">
        Trang {page}/{totalPages} · {total} học sinh
      </p>
      <div className="flex gap-2">
        {page <= 1 ? (
          <Button variant="outline" size="sm" disabled>
            <ChevronLeft className="size-4" />
            Trước
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={
              <Link href={buildHref(pathname, searchParams, page - 1)}>
                <ChevronLeft className="size-4" />
                Trước
              </Link>
            }
          />
        )}
        {page >= totalPages ? (
          <Button variant="outline" size="sm" disabled>
            Sau
            <ChevronRight className="size-4" />
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={
              <Link href={buildHref(pathname, searchParams, page + 1)}>
                Sau
                <ChevronRight className="size-4" />
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}
