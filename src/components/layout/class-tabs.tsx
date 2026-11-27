"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

type ClassTabsProps = {
  classId: string;
};

export function ClassTabs({ classId }: ClassTabsProps) {
  const pathname = usePathname();
  const base = `/lop-hoc/${classId}`;
  const tabs = [
    { href: base, label: "Tổng quan", exact: true },
    { href: `${base}/hoc-sinh`, label: "Học sinh" },
    { href: `${base}/3d`, label: "Lớp học 3D" },
    { href: `${base}/cho-ngoi`, label: "Sắp xếp chỗ ngồi" },
    { href: `${base}/chia-nhom`, label: "Chia nhóm" },
  ];

  return (
    <nav className="flex gap-1 border-b">
      {tabs.map((tab) => {
        const active = tab.exact
          ? pathname === tab.href
          : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "border-b-2 px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "border-primary text-foreground"
                : "text-muted-foreground hover:text-foreground border-transparent",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
