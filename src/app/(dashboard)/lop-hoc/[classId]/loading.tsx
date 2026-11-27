import { Skeleton } from "@/components/ui/skeleton";

export default function ClassDetailLoading() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-40 w-full max-w-sm rounded-xl" />
    </div>
  );
}
