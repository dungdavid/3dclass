"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import type { KeyboardEvent } from "react";

const GENDER_FILTER_LABELS = {
  all: "Tất cả giới tính",
  MALE: "Nam",
  FEMALE: "Nữ",
};

type StudentFilterBarProps = {
  defaultSearch?: string;
  defaultGender?: string;
};

export function StudentFilterBar({
  defaultSearch,
  defaultGender,
}: StudentFilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "all") {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    // Đổi bộ lọc thì quay lại trang 1 — tránh lọc ra ít kết quả hơn nhưng vẫn
    // đứng ở trang đã chọn trước đó, dễ hiển thị trang trống gây hiểu lầm.
    params.delete("page");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      updateParam("search", event.currentTarget.value);
    }
  }

  return (
    <div className="flex flex-wrap gap-3">
      <div className="relative min-w-48 flex-1">
        <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          key={defaultSearch}
          name="search"
          placeholder="Tìm theo tên học sinh... (nhấn Enter)"
          defaultValue={defaultSearch}
          onKeyDown={handleSearchKeyDown}
          className="pl-9"
        />
      </div>
      <Select
        key={defaultGender}
        items={GENDER_FILTER_LABELS}
        defaultValue={defaultGender ?? "all"}
        onValueChange={(value) => updateParam("gender", String(value))}
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Giới tính" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Tất cả giới tính</SelectItem>
          <SelectItem value="MALE">Nam</SelectItem>
          <SelectItem value="FEMALE">Nữ</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
