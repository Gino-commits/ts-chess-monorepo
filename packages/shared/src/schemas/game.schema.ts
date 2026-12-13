import { z } from "zod";

export const createGameSchema = z.object({
  color: z.enum(["w", "b"]).nullable(),
});

export type CreateGameBody = z.infer<typeof createGameSchema>;

export const gameIdSchema = z.object({
  gameId: z.uuid(),
});

export type PublicGame = {
  id: string;
  whiteId: string | null;
  blackId: string | null;
  status: "waiting" | "in_progress" | "completed";
};
