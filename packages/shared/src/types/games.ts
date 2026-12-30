export const GAME_RESULT = ["white", "black", "draw"] as const;

export type GameResult = (typeof GAME_RESULT)[number];

export const GAME_STATUS = ["waiting", "in_progress", "completed"] as const;

export type GameStatus = (typeof GAME_STATUS)[number];

export const END_REASON = ["checkmate", "resignation", "timeout", "stalemate", "insufficient_material", "threefold_repetition", "fifty_moves", "agreement", "abandonment"] as const;

export type EndReason = (typeof END_REASON)[number];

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

export type LiveView = {
  fen: string;
  moves: string[];
  turn: Color;
};

export type PublicGame = {
  id: string;
  whiteId: string | null;
  blackId: string | null;
  status: GameStatus;
};

export type PrivateGame = {
  id: string;
  whiteId: string | null;
  blackId: string | null;
  status: GameStatus;
};
