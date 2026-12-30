import { db } from "../config/db.js";
import type { LoginData, RegisterData } from "@chess/shared";
import { z } from "zod";
import bcrypt from "bcrypt";
import { usersTable } from "../db/schema/users.js";
import { eq, isNull, or, and } from "drizzle-orm";
import { envs } from "../config/envs.js";

type PublicUser = { id: string; email: string; name: string };

export type LoginResult = { status: "SUCCESS"; user: PublicUser } | { status: "NOT_FOUND" } | { status: "INCORRECT_PASSWORD" } | { status: "DELETED_USER" };

export type RegisterResult = { status: "SUCCESS", id: string } | { status: "EMAIL_COLLISION" | "USERNAME_COLLISION" | "SERVER_ERROR"}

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

  static register = async({ email, password, username }: RegisterData): Promise<RegisterResult>=>{
    const [existingUser] = await db.select({
      email: usersTable.email,
      name: usersTable.name
    })
    .from(usersTable)
    .where(
      or(
        eq(usersTable.email, email),
        eq(usersTable.name, username)
      )
    )
    .limit(1);

    if(existingUser){
      if(existingUser.email === email) return { status: "EMAIL_COLLISION" };
      if(existingUser.name === username) return { status: "USERNAME_COLLISION" };
    }

    const hashedPassword = await bcrypt.hash(password, envs.SALT_ROUNDS);

    const [user] = await db.insert(usersTable).values(
      {
        email,
        name: username,
        password: hashedPassword
      }
    ).$returningId();

    if (!user) {
    return { status: "SERVER_ERROR" }; 
  }

    return { status: "SUCCESS", id: user.id };
  }

  static getUser = async({ id }: { id: string})=>{

    const [user] = await db.select(
      {
        username: usersTable.name,
        email: usersTable.email,

      }
    )
    .from(usersTable)
    .where(and(eq(usersTable.id, id), isNull(usersTable.deletedAt)))
    .limit(1);

    if(!user) return { status: "NOT_FOUND" };
    return { status: "SUCCESS", user };
  }
}
