import type { Request, RequestHandler } from "express";

type AuthLocals = { userId: string };

export type AuthHandler = RequestHandler<Request["params"], unknown, unknown, Request["query"], AuthLocals>;
