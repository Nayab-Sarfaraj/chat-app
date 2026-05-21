import { Server } from "socket.io";
import type http from "node:http";

export let io!: Server;

export const userSocketMap: Record<string, string> = {};

export function initSocket(httpServer: http.Server): void {
  io = new Server(httpServer, {
    cors: {
      origin: "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`NEW USER ${socket.id}`);
    const { id } = socket.handshake.query;
    const userId = typeof id === "string" ? id : undefined;
    console.log(userId);
    if (userId) userSocketMap[userId] = socket.id;
    console.log(userSocketMap);

    socket.on("message", (data) => {
      console.log(data);
      io.emit("recieve", data);
    });

    io.emit(
      "get-online-user",
      Object.keys(userSocketMap).filter((u) => u !== undefined)
    );

    socket.on(
      "join-room",
      ({ username, roomId }: { username: string; roomId: string }) => {
        socket.join(roomId);
        console.log(`${username} joined the room ${roomId}.`);
        io.to(roomId).emit("user_joined", {
          sender: username,
          message: `${username} joined the room ${roomId}.`,
        });
      }
    );

    socket.on("send_message", ({ sender, roomId, message }) => {
      console.log({ sender, message, roomId });
      io.to(roomId).emit("receive_message", {
        sender,
        message: message,
      });
    });

    socket.on("disconnect", () => {
      console.log(`User Disconnected ${socket.id}`);
      if (userId) delete userSocketMap[userId];
      io.emit("get-online-user", Object.keys(userSocketMap));
    });
  });
}

export const getRecieverSocketId = (receiverId: string): string | undefined =>
  userSocketMap[receiverId];
