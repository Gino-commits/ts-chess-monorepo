import { DEFAULT_POSITION } from "chess.js";
import { redisClient } from "../config/redis.js";
import type { LiveGame } from "../types/games.js";

type CreateParams = {
  id: string;
  whiteId: string;
  blackId: string;
  initialTimeMs: number | null;
  clockStartedAt?: number;
};

const TTL_SECONDS = 60 * 60 * 24;
const key = (id: string) => `game:${id}`;

const busyGames = new Set<string>();

export class LiveGameStore {
  static create = async ({ id, blackId, whiteId, initialTimeMs = 600000, clockStartedAt = Date.now() }: CreateParams) => {
    const game: LiveGame = {
      blackId,
      whiteId,
      fen: DEFAULT_POSITION,
      moves: [],
      turn: "w",
      ...(initialTimeMs !== null
        ? {
            lastMoveAt: clockStartedAt,
            whiteTimeMs: initialTimeMs,
            blackTimeMs: initialTimeMs,
          }
        : {}),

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

  static update = async (id: string, changes: Partial<LiveGame>) => {
    const current = await this.get(id);
    if (!current) return null;

    const updated: LiveGame = { ...current, ...changes };
    await this.save(id, updated);
    return updated;
  };

  static remove = async (id: string) => {
    await redisClient.del(key(id));
  };

  static withLock = async <T>(id: string, task: () => Promise<T>) => {
    if (busyGames.has(id)) return { locked: true } as const;

    busyGames.add(id);
    try {
      return { locked: false, value: await task() } as const;
    } finally {
      busyGames.delete(id);
    }
  };
}
