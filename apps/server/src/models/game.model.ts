import { db } from "../config/db.js";
import { gamesTable } from "../db/schema/games.js";
import { usersTable } from "../db/schema/users.js";
import { eq, or, and, inArray } from "drizzle-orm";

type CreateParams = { playerId: string; color: "w" | "b" | null };
type CreateResult = { status: "ALREADY_IN_GAME"; gameId: string; gameStatus: "waiting" | "in_progress" } | { status: "INSERTION_ERROR" } | { status: "CREATED"; gameId: string };
const ACTIVE_STATUSES = ["waiting", "in_progress"] as const;
type ActiveStatus = (typeof ACTIVE_STATUSES)[number];
const isActive = (s: string): s is ActiveStatus => (ACTIVE_STATUSES as readonly string[]).includes(s);

export class GameModel {
  static create = async ({ playerId, color }: CreateParams): Promise<CreateResult> => {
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
          status: "waiting",
        })
        .$returningId();

      if (!created) return { status: "INSERTION_ERROR" };

      return { status: "CREATED", gameId: created.id };
    });
  };
}
