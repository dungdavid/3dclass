"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import type { SceneData } from "./types";

const ClassroomExplorer = dynamic(
  () => import("./ClassroomExplorer").then((mod) => mod.ClassroomExplorer),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[520px] flex-1 rounded-xl" />,
  },
);

type ClassroomExplorerLoaderProps = {
  sceneData: SceneData;
  showGroupColors?: boolean;
};

export function ClassroomExplorerLoader(props: ClassroomExplorerLoaderProps) {
  return <ClassroomExplorer {...props} />;
}
