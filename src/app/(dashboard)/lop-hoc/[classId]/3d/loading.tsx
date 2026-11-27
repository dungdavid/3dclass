import { Skeleton } from "@/components/ui/skeleton";

export default function Classroom3DLoading() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-[520px] w-full rounded-xl" />
    </div>
  );
}
