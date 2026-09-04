import { io } from "socket.io-client";

// Initialize client Socket.io connection with backend WebSocket server
const socket = io(process.env.REACT_APP_API_URL, {
  withCredentials: true,
  transports: ["websocket"],
});

export default socket;
