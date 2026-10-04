import { db } from "../config/db.js";
import type { LoginData, RegisterData } from "@chess/shared";
import { z } from "zod";
import bcrypt from "bcrypt";
import { usersTable } from "../db/schema/users.js";
import { eq } from "drizzle-orm";

type PublicUser = { id: string; email: string; name: string };

export type LoginResult = { status: "SUCCESS"; user: PublicUser } | { status: "NOT_FOUND" } | { status: "INCORRECT_PASSWORD" } | { status: "DELETED_USER" };

export class authModel {
  static login = async ({ identifier, password }: LoginData): Promise<LoginResult> => {
    const isEmail = z.email().safeParse(identifier).success;

    const [user] = await db
      .select({
        id: usersTable.id,
        email: usersTable.email,
        name: usersTable.name,
        password: usersTable.password,
        deletedAt: usersTable.deletedAt,
      })
      .from(usersTable)
      .where(isEmail ? eq(usersTable.email, identifier) : eq(usersTable.name, identifier))
      .limit(1);

    if (!user) return { status: "NOT_FOUND" };

    const correctPassword = await bcrypt.compare(password, user.password);
    if (!correctPassword) return { status: "INCORRECT_PASSWORD" };

    if (user.deletedAt) return { status: "DELETED_USER" };

    return {
      status: "SUCCESS",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  };
}
