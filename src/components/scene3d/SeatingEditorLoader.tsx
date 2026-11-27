"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import type { SceneData } from "./types";

const SeatingEditor = dynamic(
  () => import("./SeatingEditor").then((mod) => mod.SeatingEditor),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[520px] flex-1 rounded-xl" />,
  },
);

type SeatingEditorLoaderProps = {
  sceneData: SceneData;
};

export function SeatingEditorLoader(props: SeatingEditorLoaderProps) {
  return <SeatingEditor {...props} />;
}
