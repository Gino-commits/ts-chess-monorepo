import type { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { envs } from "../config/envs.js";
import { sessionMiddleware } from "../middlewares/session.middleware.js";
import type { ClientToServerEvents, ServerToClientEvents, SocketData } from "@chess/shared";
import { registerSystemHandlers } from "./handlers/system.handlers.js";
import { registerGameHandlers } from "./handlers/game.handlers.js";

export function initSockets(httpServer: HttpServer) {
  const io = new Server<ClientToServerEvents, ServerToClientEvents, {}, SocketData>(httpServer, {
    cors: {
      origin: envs.ACCEPTED_ORIGINS,
      credentials: true,
    },
  });

  io.engine.use(sessionMiddleware as unknown as Parameters<typeof io.engine.use>[0]);

  io.use((socket, next) => {
    const session = (socket.request as any).session;
    if (!session?.userId) return next(new Error("unauthorized"));
    socket.data.userId = session.userId;
    next();
  });

  io.on("connection", (socket) => {
    console.log(`socket conectado: user ${socket.data.userId}`);

    // Handlers
    registerSystemHandlers(io, socket);
    registerGameHandlers(io, socket);

    socket.on("disconnect", (reason) => {
      console.log(`socket desconectado: user ${socket.data.userId} (${reason})`);
    });
  });

  return io;
}
