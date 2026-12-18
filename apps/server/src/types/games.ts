import type { GameStatus } from "@chess/shared";

export type LiveGame = {
  whiteId: string;
  blackId: string;
  fen: string;
  moves: string[]; // SAN: ["e4", "e5", "Nf3"]
  turn: "w" | "b";
  whiteTimeMs: number;
  blackTimeMs: number;
  lastMoveAt: number;
  status: GameStatus;
};
