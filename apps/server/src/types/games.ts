import type { GameStatus, Color } from "@chess/shared";
import { gamesTable } from "../db/schema/games.js";

export type LiveGame = {
  whiteId: string;
  blackId: string;
  fen: string;
  moves: string[]; // SAN: ["e4", "e5", "Nf3"]
  turn: Color;
  // whiteTimeMs: number;
  // blackTimeMs: number;
  // lastMoveAt: number;
  status: GameStatus;
};

export type Game = typeof gamesTable.$inferSelect;
