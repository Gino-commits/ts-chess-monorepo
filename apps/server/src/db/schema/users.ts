import { snakeCase } from "drizzle-orm/mysql-core";
import { uuidv7 as uuid } from "uuidv7";

export const usersTable = snakeCase.table("users", (t) => ({
  id: t
    .varchar({ length: 36 })
    .primaryKey()
    .$defaultFn(() => uuid()),
  name: t.varchar({ length: 50 }).notNull().unique(),
  email: t.varchar({ length: 255 }).notNull().unique(),
  password: t.varchar({ length: 255 }).notNull(),
  createdAt: t.timestamp().defaultNow().notNull(),
  updatedAt: t.timestamp().defaultNow().onUpdateNow().notNull(),
  deletedAt: t.timestamp(),
}));
