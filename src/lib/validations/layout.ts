import { z } from "zod";

export const gapSchema = z.object({
  row: z.number().int().min(0),
  column: z.number().int().min(0),
});

export const layoutInputSchema = z.object({
  rows: z
    .number()
    .int()
    .min(1, "Phải có ít nhất 1 hàng")
    .max(20, "Tối đa 20 hàng"),
  columns: z
    .number()
    .int()
    .min(1, "Phải có ít nhất 1 cột")
    .max(20, "Tối đa 20 cột"),
  defaultCapacity: z
    .number()
    .int()
    .min(1, "Sức chứa tối thiểu là 1")
    .max(4, "Sức chứa tối đa là 4"),
  gaps: z.array(gapSchema).default([]),
});

export type LayoutInput = z.infer<typeof layoutInputSchema>;
