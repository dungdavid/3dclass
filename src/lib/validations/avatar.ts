import { z } from "zod";

export const avatarInputSchema = z.object({
  avatarId: z.string().trim().min(1, "Vui lòng chọn nhân vật"),
});

export type AvatarInput = z.infer<typeof avatarInputSchema>;
