import z from "zod";

export const GAME_RESULT = ["w_checkmate", "b_checkmate", "w_surrender", "b_surrender", "abandoned", "draw"] as const;

export type GameResult = (typeof GAME_RESULT)[number];

export const GAME_STATUS = ["waiting", "in_progress", "completed"] as const;

export type GameStatus = (typeof GAME_STATUS)[number];

export type Color = "w" | "b";

export type GameView = {
  fen: string;
  moves: string[];
  turn: Color;
  // whiteTimeMs: number;
  // blackTimeMs: number;
  status: GameStatus;
};

export type Square = `${"a" | "b" | "c" | "d" | "e" | "f" | "g" | "h"}${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8}`;

const squareSchema = z.custom<Square>((v) => typeof v === "string" && /^[a-h][1-8]$/.test(v));

export const movementSchema = z.object({
  from: squareSchema,
  to: squareSchema,
  promotion: z.enum(["q", "r", "b", "n"]).optional(),
});
export type Movement = z.infer<typeof movementSchema>;

export const movePayloadSchema = z.object({
  gameId: z.string(), // o tu gameIdSchema
  movement: movementSchema,
});

export type LiveView = {
  fen: string;
  moves: string[];
  turn: Color;
};
