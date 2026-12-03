import { io } from "socket.io-client";

const apiUrl = (process.env.REACT_APP_API_URL || "https://app.aquazenn.live/api")
  .trim()
  .replace(/\/+$/, "");
const socketUrl = process.env.REACT_APP_SOCKET_URL?.trim() || apiUrl.replace(/\/api$/i, "");

const socket = io(socketUrl, { autoConnect: true, reconnection: true });

export default socket;
