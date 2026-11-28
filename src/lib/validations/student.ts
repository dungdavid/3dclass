import { z } from "zod";

export const genderValues = ["MALE", "FEMALE"] as const;

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null));

export const studentInputSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập họ tên học sinh")
    .max(100, "Họ tên quá dài"),
  gender: z.enum(genderValues, { message: "Vui lòng chọn giới tính" }),
  address: optionalText(200, "Địa chỉ quá dài"),
  parentName: optionalText(100, "Tên phụ huynh quá dài"),
  parentPhone: z
    .string()
    .trim()
    .max(20, "Số điện thoại quá dài")
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null))
    .refine(
      (value) => value === null || /^[0-9+\-\s().]+$/.test(value),
      "Số điện thoại không hợp lệ",
    ),
});

export type StudentInput = z.infer<typeof studentInputSchema>;

export const studentFilterSchema = z.object({
  search: z.string().trim().max(100).optional(),
  gender: z.enum(genderValues).optional(),
});

export type StudentFilter = z.infer<typeof studentFilterSchema>;

export const DEFAULT_STUDENT_PAGE_SIZE = 10;

export const studentPaginationSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1),
});
