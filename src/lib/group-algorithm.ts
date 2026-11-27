/** Fisher–Yates shuffle — không thay đổi mảng gốc. */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = result[i];
    const swapped = result[j];
    if (temp === undefined || swapped === undefined) continue;
    result[i] = swapped;
    result[j] = temp;
  }
  return result;
}

/**
 * Xáo trộn ngẫu nhiên rồi chia đều theo kiểu round-robin vào `groupCount`
 * nhóm — chênh lệch số lượng giữa các nhóm tối đa là 1 (một số nhóm nhận
 * nhiều hơn các nhóm khác đúng 1 phần tử khi không chia hết).
 */
export function distributeIntoGroups<T>(
  items: readonly T[],
  groupCount: number,
): T[][] {
  if (!Number.isInteger(groupCount) || groupCount < 1) {
    throw new Error("Số nhóm phải là số nguyên lớn hơn 0");
  }

  const groups: T[][] = Array.from({ length: groupCount }, () => []);
  shuffleArray(items).forEach((item, index) => {
    groups[index % groupCount]?.push(item);
  });
  return groups;
}
