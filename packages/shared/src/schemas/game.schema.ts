import { z } from "zod";
import type { Square } from "../types/games.js";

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

export const squareSchema = z.custom<Square>((v) => typeof v === "string" && /^[a-h][1-8]$/.test(v), "Invalid square");

export const movementSchema = z.object({
  from: squareSchema,
  to: squareSchema,
  promotion: z.exactOptional(z.enum(["q", "r", "b", "n"])),
});
export type Movement = z.infer<typeof movementSchema>;

export const movePayloadSchema = z.object({
  gameId: z.string(),
  movement: movementSchema,
});

export type MovePayload = z.infer<typeof movePayloadSchema>;
