import { z } from "zod";

export const gradeValues = [
  "GRADE_6",
  "GRADE_7",
  "GRADE_8",
  "GRADE_9",
] as const;

export const classInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên lớp")
    .max(100, "Tên lớp quá dài"),
  grade: z.enum(gradeValues, { message: "Vui lòng chọn khối lớp" }),
  schoolYear: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{4}$/, "Năm học phải theo định dạng YYYY-YYYY"),
  description: z
    .string()
    .trim()
    .max(500, "Mô tả quá dài")
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export type ClassInput = z.infer<typeof classInputSchema>;
