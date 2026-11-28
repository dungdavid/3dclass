import { z } from "zod";

export const avatarInputSchema = z.object({
  avatarId: z.string().trim().min(1, "Vui lòng chọn nhân vật"),
  // "" nghĩa là bỏ màu tùy chỉnh, dùng lại màu mặc định của preset — xem avatar.service.ts.
  outfitColor: z.string().trim().optional(),
});

export type AvatarInput = z.infer<typeof avatarInputSchema>;
