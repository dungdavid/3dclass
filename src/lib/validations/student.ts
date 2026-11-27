import { z } from "zod";

export const genderValues = ["MALE", "FEMALE"] as const;

export const studentInputSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập họ tên học sinh")
    .max(100, "Họ tên quá dài"),
  gender: z.enum(genderValues, { message: "Vui lòng chọn giới tính" }),
});

export type StudentInput = z.infer<typeof studentInputSchema>;

export const studentFilterSchema = z.object({
  search: z.string().trim().max(100).optional(),
  gender: z.enum(genderValues).optional(),
});

export type StudentFilter = z.infer<typeof studentFilterSchema>;
