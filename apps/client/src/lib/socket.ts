import { io } from "socket.io-client";

export const socket = io(import.meta.env.VITE_API_URL, {
  withCredentials: true, // sends the session cookie on handshake
  autoConnect: false,
});
