export const GAME_RESULT = ["w_checkmate", "b_checkmate", "w_surrender", "b_surrender", "abandoned", "draw"] as const;

export type GameResult = (typeof GAME_RESULT)[number];

export const GAME_STATUS = ["waiting", "in_progress", "completed"] as const;

export type GameStatus = (typeof GAME_STATUS)[number];

export type Color = "w" | "b";

export type GameView = {
  fen: string;
  moves: string[];
  turn: Color;
  whiteTimeMs: number;
  blackTimeMs: number;
  status: GameStatus;
};
