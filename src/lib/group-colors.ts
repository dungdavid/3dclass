export const GROUP_COLORS = [
  "#2458c4",
  "#1f8a4c",
  "#c0392b",
  "#d63384",
  "#6f42c1",
  "#20a39e",
  "#e08e0b",
  "#495057",
];

export function groupColor(groupIndex: number | null): string | null {
  if (groupIndex === null) return null;
  return GROUP_COLORS[groupIndex % GROUP_COLORS.length] ?? null;
}
