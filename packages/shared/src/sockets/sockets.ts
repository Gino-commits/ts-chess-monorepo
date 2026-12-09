export interface ClientToServerEvents {
  ping: (cb: (res: { pong: boolean; userId: string }) => void) => void;
}
export interface ServerToClientEvents {}
export interface SocketData {
  userId: string;
}
