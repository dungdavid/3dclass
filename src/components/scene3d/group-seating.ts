type GroupedStudent = { id: string; groupIndex: number | null };
type ZoneSeat = { id: string; capacity: number; row: number; column: number };

/**
 * Xếp học sinh đã có nhóm vào bàn theo từng khu vực (cột) để xem trực quan
 * trong màn hình Chia nhóm — KHÔNG ghi đè sơ đồ chỗ ngồi thật đã lưu DB, chỉ
 * dùng cho hiển thị. Học sinh chưa có nhóm (groupIndex null) không nằm trong
 * kết quả, vẫn hiển thị theo chỗ ngồi thật/khu chờ như bình thường.
 */
export function clusterStudentsByGroup<S extends GroupedStudent>(
  students: S[],
  seats: ZoneSeat[],
): Map<string, string> {
  const groupedStudents = students
    .filter((student) => student.groupIndex !== null)
    .sort((a, b) => (a.groupIndex as number) - (b.groupIndex as number));

  const slots: string[] = [];
  for (const seat of [...seats].sort(
    (a, b) => a.column - b.column || a.row - b.row,
  )) {
    for (let i = 0; i < seat.capacity; i++) slots.push(seat.id);
  }

  // Dư ghế thì dãn học sinh ra đều theo khoảng trống thay vì ngồi sát nhau —
  // step >= 1 nên luôn tăng dần, không bao giờ trùng slot (step = 1 khi vừa
  // đủ chỗ thì giữ nguyên cách xếp liền kề như cũ).
  const step =
    groupedStudents.length > 0 ? slots.length / groupedStudents.length : 1;

  const map = new Map<string, string>();
  groupedStudents.forEach((student, index) => {
    const slotIndex = step >= 1 ? Math.floor(index * step) : index;
    const seatId = slots[slotIndex];
    if (seatId) map.set(student.id, seatId);
  });
  return map;
}
