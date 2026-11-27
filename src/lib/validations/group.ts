import { z } from "zod";

export const groupCountInputSchema = z.object({
  groupCount: z
    .number()
    .int()
    .min(1, "Số nhóm phải lớn hơn 0"),
});

export type GroupCountInput = z.infer<typeof groupCountInputSchema>;
