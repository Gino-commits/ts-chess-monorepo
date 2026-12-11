import { snakeCase } from "drizzle-orm/mysql-core";
import { uuidv7 as uuid } from "uuidv7";
import { usersTable as users } from "./users.js";
import { GAME_STATUS } from "../enum/gameStatus.js";
import { GAME_RESULT } from "../enum/gameResult.js";

export const gamesTable = snakeCase.table("games", (t) => ({
  id: t
    .varchar({ length: 36 })
    .primaryKey()
    .$defaultFn(() => uuid()),
  whiteId: t
    .varchar({ length: 36 })
    .references(() => users.id, { onDelete: "restrict" })
    .notNull(),
  blackId: t
    .varchar({ length: 36 })
    .references(() => users.id, { onDelete: "restrict" })
    .notNull(),
  status: t.mysqlEnum(GAME_STATUS).default("in_progress").notNull(),
  result: t.mysqlEnum(GAME_RESULT),
  pgn: t.text(),
  createdAt: t.timestamp().defaultNow().notNull(),
  updatedAt: t.timestamp().defaultNow().onUpdateNow().notNull(),
}));
