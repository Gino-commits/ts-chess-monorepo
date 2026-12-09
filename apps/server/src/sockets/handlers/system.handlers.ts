import type { Server, Socket } from "socket.io";

export function registerSystemHandlers(io: Server, socket: Socket) {
  socket.on("ping", (cb) => {
    cb?.({ pong: true, userId: socket.data.userId });
  });
}
