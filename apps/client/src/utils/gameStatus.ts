import type { Chess } from "chess.js";

export function getStatus(game: Chess): string {
  const turn = game.turn() === "w" ? "White" : "Black";
  const opponent = game.turn() === "w" ? "Black" : "White";

  if (game.isCheckmate()) return `Checkmate. ${opponent} wins`;

  if (game.isStalemate()) return "Draw by stalemate";
  if (game.isInsufficientMaterial()) return "Draw by insufficient material";
  if (game.isThreefoldRepetition()) return "Draw by threefold repetition";
  if (game.isDrawByFiftyMoves()) return "Draw by the fifty-move rule";
  if (game.isDraw()) return "Draw"; // por si chess.js agrega otro tipo de tablas

  return `${turn} to move${game.inCheck() ? " (check)" : ""}`;
}
