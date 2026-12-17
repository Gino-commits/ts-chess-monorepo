export const GAME_RESULT = ["w_checkmate", "b_checkmate", "w_surrender", "b_surrender", "abandoned", "draw"] as const;

export type GameResult = (typeof GAME_RESULT)[number];
