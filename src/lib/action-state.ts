import { flattenError, type ZodError } from "zod";

export type ActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export const initialActionState: ActionState = { status: "idle" };

export function zodFieldErrors(
  error: ZodError<Record<string, unknown>>,
): Record<string, string[]> {
  const flattened = flattenError(error).fieldErrors;
  const result: Record<string, string[]> = {};
  for (const [field, messages] of Object.entries(flattened)) {
    if (messages) result[field] = messages;
  }
  return result;
}
