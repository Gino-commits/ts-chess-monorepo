import { z } from "zod";

export const createGameSchema = z.object({
  color: z.enum(["w", "b"]).nullable(),
});

export type CreateGameBody = z.infer<typeof createGameSchema>;
