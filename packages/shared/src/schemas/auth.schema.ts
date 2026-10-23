import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().min(3, { message: "Identifier must contain at least 3 characters"}),
  password: z.string().min(8, { message: "Password must be at least 8 characters long" }).max(72, { message: "Password is too large" }),
});

export const registerSchema = z.object({
  email: z.email(),
  username: z
    .string()
    .min(3, { message: "Username must contain at least 3 characters"})
    .max(20, { message: "Username is too large"})
    .regex(/^[a-zA-Z0-9_]+$/),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long" })
    .max(72, { message: "Password is too large" })
    .regex(/[a-zA-Z]/, "Must contain at least one letter")
    .regex(/[0-9]/, "Must contain at least one number"),
});

export type LoginData = z.infer<typeof loginSchema>;

export type RegisterData = z.infer<typeof registerSchema>;
