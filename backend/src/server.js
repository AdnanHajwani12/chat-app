import http from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();

const PORT = process.env.PORT || 4000;

// ✅ SIMPLE IN-MEMORY STORAGE
let messages = []; 
let onlineUsers = new Set();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

// ✅ SIMPLE SOCKET AUTH
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error("No token"));

  try {
    const user = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = user;
    next();
  } catch {
    next(new Error("Invalid token"));
  }
});

io.on("connection", (socket) => {
  console.log("Connected:", socket.user.email);

  // ✅ PRESENCE
  onlineUsers.add(socket.user.email);
  io.emit("online_users", [...onlineUsers]);

  // ✅ JOIN CHANNEL + SEND HISTORY
  socket.on("join_channel", (channelId) => {
    socket.join(channelId);

    const history = messages.filter(
      m => m.channelId === channelId
    );

    socket.emit("message_history", history);
  });

  // ✅ SEND MESSAGE
  socket.on("send_message", (data) => {
    const message = {
      channelId: data.channelId,
      user: socket.user.email,
      text: data.text,
      time: new Date().toLocaleTimeString()
    };

    messages.push(message);

    io.to(data.channelId).emit("new_message", message);
  });

  // ✅ DISCONNECT
  socket.on("disconnect", () => {
    onlineUsers.delete(socket.user.email);
    io.emit("online_users", [...onlineUsers]);
  });
});

server.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});