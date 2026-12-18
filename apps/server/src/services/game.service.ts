import { LiveGameStore } from "../stores/live-game.store.js";
import { GameModel, type JoinParams } from "../models/game.model.js";
import type { LiveGame } from "../types/games.js";

export class GameService {
  static join = async (params: JoinParams) => {
    const result = await GameModel.join(params);

    if (result.status === "JOINED") {
      try {
        await LiveGameStore.create({
          id: result.game.id,
          whiteId: result.game.whiteId!,
          blackId: result.game.blackId!,
          //initialTimeMs: result.game.initialTimeMs,
          //startedAt: result.game.startedAt.getTime(),
        });
      } catch (error) {
        console.error(error);
      }
    }

    return result;
  };
}
