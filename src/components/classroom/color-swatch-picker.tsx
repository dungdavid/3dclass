"use client";

import { OUTFIT_COLOR_PALETTE } from "@/lib/outfit-colors";

type ColorSwatchPickerProps = {
  currentColor: string;
  isCustom: boolean;
  disabled?: boolean;
  onSelect: (color: string) => void;
  onReset: () => void;
};

export function ColorSwatchPicker({
  currentColor,
  isCustom,
  disabled,
  onSelect,
  onReset,
}: ColorSwatchPickerProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium">Màu áo tùy chỉnh</p>
      <div className="flex flex-wrap items-center gap-1.5">
        {OUTFIT_COLOR_PALETTE.map((color) => (
          <button
            key={color}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(color)}
            aria-label={`Chọn màu ${color}`}
            className={`size-6 rounded-full border-2 transition-transform ${
              isCustom && currentColor === color
                ? "border-primary scale-110"
                : "border-transparent"
            }`}
            style={{ backgroundColor: color }}
          />
        ))}
        <button
          type="button"
          disabled={disabled || !isCustom}
          onClick={onReset}
          className="text-muted-foreground hover:bg-accent disabled:opacity-40 rounded-full border px-2 py-0.5 text-[10px] whitespace-nowrap"
        >
          Mặc định
        </button>
      </div>
    </div>
  );
}
