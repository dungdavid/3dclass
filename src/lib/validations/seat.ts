import { z } from "zod";

export const seatChangeSchema = z.object({
  studentId: z.string().min(1),
  seatId: z.string().min(1).nullable(),
});

export const seatChangesInputSchema = z
  .array(seatChangeSchema)
  .min(1, "Không có thay đổi nào để lưu");

export type SeatChangeInput = z.infer<typeof seatChangeSchema>;
