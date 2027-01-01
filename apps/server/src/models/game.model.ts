import type { EndReason, GameResult } from "@chess/shared";
import { db } from "../config/db.js";
import { gamesTable } from "../db/schema/games.js";
import { usersTable } from "../db/schema/users.js";
import { eq, or, and, inArray, isNull } from "drizzle-orm";

type CreateParams = { playerId: string; color: "w" | "b" | null; initialTimeMs: number | null; incrementMs: number | null };
type CreateResult = { status: "ALREADY_IN_GAME"; gameId: string; gameStatus: "waiting" | "in_progress" } | { status: "INSERTION_ERROR" } | { status: "CREATED"; gameId: string };
const ACTIVE_STATUSES = ["waiting", "in_progress"] as const;
type ActiveStatus = (typeof ACTIVE_STATUSES)[number];
const isActive = (s: string): s is ActiveStatus => (ACTIVE_STATUSES as readonly string[]).includes(s);

type Game = typeof gamesTable.$inferSelect;

export type JoinParams = { gameId: string; playerId: string };
type JoinResult =
  | {
      status: "JOINED";
      game: Game;
    }
  | {
      status: "ALREADY_PLAYER";
      game: Game;
    }
  | { status: "NOT_FOUND" }
  | { status: "NOT_AVAILABLE" }
  | { status: "ALREADY_IN_GAME" };

type ResignResult = { status: "SUCCESS"; id: string; color: "w" | "b" } | { status: "NOT_FOUND" };

type SaveParams = { gameId: string; result: GameResult; endReason: EndReason; pgn: string };

type SaveResult = { status: "NOT_UPDATED" } | { status: "SUCCESS" };

type CancelResult = { status: "SUCCESS" | "NOT_FOUND" | "NOT_PLAYER" | "ALREADY_STARTED" | "SUCCESS" };

export class GameModel {
  static create = async ({ playerId, color, initialTimeMs, incrementMs }: CreateParams): Promise<CreateResult> => {
    const side = color ?? (Math.random() < 0.5 ? "w" : "b");

    return db.transaction(async (tx): Promise<CreateResult> => {
      // Lock sobre el jugador para serializar creaciones concurrentes
      await tx.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.id, playerId)).for("update");

      const [existing] = await tx
        .select({ gameId: gamesTable.id, status: gamesTable.status })
        .from(gamesTable)
        .where(and(or(eq(gamesTable.blackId, playerId), eq(gamesTable.whiteId, playerId)), inArray(gamesTable.status, ACTIVE_STATUSES)))
        .limit(1);

      if (existing) {
        if (!isActive(existing.status)) {
          throw new Error(`Unexpected game status (GameModel.create): ${existing.status}`);
        }
        return { status: "ALREADY_IN_GAME", gameId: existing.gameId, gameStatus: existing.status };
      }

      const [created] = await tx
        .insert(gamesTable)
        .values({
          ...(side === "w" ? { whiteId: playerId } : { blackId: playerId }),
          initialTimeMs,
          incrementMs: initialTimeMs !== null ? (incrementMs ?? 0) : 0,
          status: "waiting",
        })
        .$returningId();

      if (!created) return { status: "INSERTION_ERROR" };

      return { status: "CREATED", gameId: created.id };
    });
  };

  static findById = async (id: string) => {
    const [game] = await db.select().from(gamesTable).where(eq(gamesTable.id, id)).limit(1);
    return game;
  };

  static join = async ({ gameId, playerId }: JoinParams) => {
    return db.transaction(async (tx): Promise<JoinResult> => {
      await tx.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.id, playerId)).for("update");

      const [game] = await tx.select().from(gamesTable).where(eq(gamesTable.id, gameId));

      if (!game) return { status: "NOT_FOUND" };

      if (game.whiteId === playerId || game.blackId === playerId) return { status: "ALREADY_PLAYER", game };
      if (game.status !== "waiting") return { status: "NOT_AVAILABLE" };

      const [active] = await tx
        .select({ id: gamesTable.id })
        .from(gamesTable)
        .where(and(or(eq(gamesTable.whiteId, playerId), eq(gamesTable.blackId, playerId)), inArray(gamesTable.status, ACTIVE_STATUSES)))
        .limit(1);

      if (active) return { status: "ALREADY_IN_GAME" };

      const slot = game.whiteId === null ? "whiteId" : "blackId";

      const [result] = await tx
        .update(gamesTable)
        .set({
          [slot]: playerId,
          status: "in_progress",
        })
        .where(and(eq(gamesTable.id, gameId), eq(gamesTable.status, "waiting"), isNull(gamesTable[slot])));

      if (result.affectedRows === 0) return { status: "NOT_AVAILABLE" };

      return {
        status: "JOINED",
        game: { ...game, [slot]: playerId, status: "in_progress" },
      };
    });
  };

  static resign = async ({ playerId }: { playerId: string }) => {
    return db.transaction(async (tx): Promise<ResignResult> => {
      await tx.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.id, playerId)).for("update");

      const [game] = await tx
        .select()
        .from(gamesTable)
        .where(and(or(eq(gamesTable.whiteId, playerId), eq(gamesTable.blackId, playerId)), eq(gamesTable.status, "in_progress")));
      if (!game) return { status: "NOT_FOUND" };

      const color = game.whiteId === playerId ? "w" : "b";

      await tx
        .update(gamesTable)
        .set({
          status: "completed",
          result: color === "w" ? "black" : "white",
          endReason: "resignation",
        })
        .where(eq(gamesTable.id, game.id));

      return { status: "SUCCESS", id: game.id, color };
    });
  };

  static save = async ({ gameId, result, endReason, pgn }: SaveParams): Promise<SaveResult> => {
    const [updateResult] = await db
      .update(gamesTable)
      .set({
        result,
        endReason,
        pgn,
        status: "completed",
      })
      .where(eq(gamesTable.id, gameId));
    if (updateResult.affectedRows === 0) return { status: "NOT_UPDATED" };
    return { status: "SUCCESS" };
  };

  static findActiveByUserId = async (userId: string): Promise<string | undefined> => {
    const [activeGame] = await db
      .select()
      .from(gamesTable)
      .where(and(or(eq(gamesTable.whiteId, userId), eq(gamesTable.blackId, userId)), or(eq(gamesTable.status, "waiting"), eq(gamesTable.status, "in_progress"))))
      .limit(1);

    return activeGame?.id;
  };

  static cancel = async ({ gameId, userId }: { gameId: string; userId: string }): Promise<CancelResult> => {
    return db.transaction(async (tx) => {
      const [game] = await tx.select().from(gamesTable).where(eq(gamesTable.id, gameId)).for("update");
      if (!game) return { status: "NOT_FOUND" };
      if (game.whiteId != userId && game.blackId != userId) return { status: "NOT_PLAYER" };
      if (game.whiteId && game.blackId) return { status: "ALREADY_STARTED" };

      await tx.delete(gamesTable).where(eq(gamesTable.id, game.id));

      return { status: "SUCCESS" };
    });
  };
}
