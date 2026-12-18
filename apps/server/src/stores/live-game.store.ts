import { DEFAULT_POSITION } from "chess.js";
import { redisClient } from "../config/redis.js";
import type { LiveGame } from "../types/games.js";

type CreateParams = {
  id: string;
  whiteId: string;
  blackId: string;
  //   initialTimeMs: number;
  //   clockStartedAt?: number;
};

const TTL_SECONDS = 60 * 60 * 24;
const key = (id: string) => `game:${id}`;

export class LiveGameStore {
  static create = async ({ id, blackId, whiteId /*initialTimeMs, clockStartedAt = Date.now()*/ }: CreateParams) => {
    const game: LiveGame = {
      blackId,
      whiteId,
      fen: DEFAULT_POSITION,
      //   lastMoveAt: clockStartedAt,
      moves: [],
      turn: "w",
      //   whiteTimeMs: initialTimeMs,
      //   blackTimeMs: initialTimeMs,
      status: "in_progress",
    };

    const res = await redisClient.set(key(id), JSON.stringify(game), {
      expiration: {
        type: "EX",
        value: TTL_SECONDS,
      },
    });

    return res === "OK";
  };

  static get = async (id: string) => {
    const raw = await redisClient.get(key(id));
    return raw ? (JSON.parse(raw) as LiveGame) : null;
  };

  static save = async (id: string, game: LiveGame) => {
    await redisClient.set(key(id), JSON.stringify(game), {
      expiration: {
        type: "EX",
        value: TTL_SECONDS,
      },
    });
  };

  static remove = async (id: string) => {
    await redisClient.del(key(id));
  };
}
