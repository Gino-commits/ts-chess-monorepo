import type { PublicGame, GameView, LiveView } from "@chess/shared";
import type { LiveGame } from "../types/games.js";

export const toPublicGame = (game: PublicGame): PublicGame => ({
  id: game.id,
  whiteId: game.whiteId,
  blackId: game.blackId,
  status: game.status,
});

export const toGameView = (game: LiveGame, now = Date.now()): GameView => {
  // const elapsed = game.status === "in_progress" ? now - game.lastMoveAt : 0;
  return {
    fen: game.fen,
    moves: game.moves,
    turn: game.turn,
    // whiteTimeMs: game.turn === "w" ? Math.max(0, game.whiteTimeMs - elapsed) : game.whiteTimeMs,
    // blackTimeMs: game.turn === "b" ? Math.max(0, game.blackTimeMs - elapsed) : game.blackTimeMs,
    status: game.status,
  };
};

export const toLiveView = (game: LiveGame): LiveView => {
  return {
    fen: game.fen,
    moves: game.moves,
    turn: game.turn,
  };
};
