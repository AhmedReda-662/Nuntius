import express from "express";
import http from "http";
import { Server } from "socket.io";

function getReceiverSocketId(receiverId) {
  return userSocketMap[receiverId];
}

const app = express();

const server = http.createServer(app);
const allowOrigins = process.env.FRONTEND_URL || "http://localhost:5173";

const io = new Server(server, { cors: { origin: allowOrigins } });

const userSocketMap = {};

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  if (userId) userSocketMap[userId] = socket.id;
  // Emit the updated list of online users to all connected clients
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("disconnect", () => {
    if (userId) delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export { app, server, io, getReceiverSocketId };
