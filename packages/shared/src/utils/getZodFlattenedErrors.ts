import { z, ZodError } from "zod";

export function getZodFlattenedErrors<T>(error: ZodError<T>) {
  return z.flattenError(error).fieldErrors;
}
