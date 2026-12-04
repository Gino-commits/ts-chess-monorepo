import { type PieceSymbol, type Square } from "chess.js";

export type MoveInput = { from: Square; to: Square; promotion?: PieceSymbol };
