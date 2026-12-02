/** Hằng số bố cục không gian 3D — tất cả toạ độ tính từ đây, không lưu trong DB. */

export const SEAT_SPACING_X = 1.5;
export const SEAT_SPACING_Z = 1.7;
export const FRONT_OFFSET = 3; // khoảng trống giữa bảng/bục giảng và bàn đầu tiên
export const ROOM_PADDING = 1.8; // lối đi quanh bàn ghế tới tường
export const SEAT_WIDTH_PER_STUDENT = 0.7;

export function seatPosition(
  row: number,
  column: number,
  columns: number,
): [number, number, number] {
  const x = (column - (columns - 1) / 2) * SEAT_SPACING_X;
  const z = FRONT_OFFSET + row * SEAT_SPACING_Z;
  return [x, 0, z];
}

export function roomDimensions(rows: number, columns: number) {
  const width = Math.max(columns, 1) * SEAT_SPACING_X + ROOM_PADDING * 2;
  const depth =
    FRONT_OFFSET + Math.max(rows, 1) * SEAT_SPACING_Z + ROOM_PADDING;
  return { width, depth };
}

export const UNASSIGNED_SPACING_X = 0.6;
export const UNASSIGNED_SPACING_Z = 0.6;

/** Xếp học sinh chưa có chỗ ngồi thành lưới nhiều hàng thay vì 1 hàng dài chồng lấn. */
export function unassignedStudentPosition(
  index: number,
  total: number,
  roomWidth: number,
): [number, number, number] {
  if (total <= 0) return [0, 0, 0];

  const perRow = Math.max(1, Math.floor(roomWidth / UNASSIGNED_SPACING_X));
  const row = Math.floor(index / perRow);
  const col = index % perRow;
  const rowCount = Math.ceil(total / perRow);
  const countInThisRow =
    row === rowCount - 1 ? total - row * perRow : perRow;

  const x = (col - (countInThisRow - 1) / 2) * UNASSIGNED_SPACING_X;
  const z = row === 0 ? 0 : -row * UNASSIGNED_SPACING_Z;
  return [x, 0, z];
}
