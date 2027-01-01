import { snakeCase } from "drizzle-orm/mysql-core";
import { uuidv7 as uuid } from "uuidv7";
import { usersTable as users } from "./users.js";
import { END_REASON, GAME_RESULT, GAME_STATUS } from "@chess/shared";

export const gamesTable = snakeCase.table("games", (t) => ({
  id: t
    .varchar({ length: 36 })
    .primaryKey()
    .$defaultFn(() => uuid()),
  whiteId: t.varchar({ length: 36 }).references(() => users.id, { onDelete: "restrict" }),
  blackId: t.varchar({ length: 36 }).references(() => users.id, { onDelete: "restrict" }),
  status: t.mysqlEnum(GAME_STATUS).default("in_progress").notNull(),
  result: t.mysqlEnum(GAME_RESULT),
  endReason: t.mysqlEnum(END_REASON),
  pgn: t.text(),
  createdAt: t.timestamp().defaultNow().notNull(),
  updatedAt: t.timestamp().defaultNow().onUpdateNow().notNull(),
  initialTimeMs: t.int(),
  incrementMs: t.int().notNull().default(0),
}));
