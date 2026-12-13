import type { PublicGame } from "@chess/shared";

export const toPublicGame = (game: PublicGame): PublicGame => ({
  id: game.id,
  whiteId: game.whiteId,
  blackId: game.blackId,
  status: game.status,
});
