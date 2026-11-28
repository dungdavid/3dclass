export const OUTFIT_COLOR_PALETTE: readonly string[] = [
  "#2458c4",
  "#1f8a4c",
  "#c0392b",
  "#d63384",
  "#6f42c1",
  "#20a39e",
  "#e67e22",
  "#f1c40f",
  "#16a085",
  "#2c3e50",
  "#8e44ad",
  "#e74c3c",
  "#27ae60",
  "#2980b9",
  "#d35400",
  "#7f8c8d",
  "#ff6b81",
  "#00bcd4",
];

export function isValidOutfitColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}
