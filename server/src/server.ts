import express, { type Express } from "express";
import connectToDB from "./config/db.js";
import globalErrorHandler from "./middleware/error.js";
import api from "./routes/index.js";
import cors from "cors"
import http from "http";
import { Server } from "socket.io";
import "dotenv/config";
await connectToDB();
const app: Express = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors({origin:"*",credentials:true}))
app.use("/api", api);
app.use(globalErrorHandler);

 export const server = http.createServer(app);
const userSocketMap={}
export const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // your Next.js frontend
    methods: ["GET", "POST"],
  },
});
io.on("connection", (socket) => {
  console.log(`NEW USER ${socket.id}`);
  const {id}=socket.handshake.query
  console.log(id)
  if(id)userSocketMap[id]=socket.id
  console.log(userSocketMap)
socket.on("message",(data)=>{
  console.log(data)
  io.emit("recieve",data)
}
)
io.emit("get-online-user",Object.keys(userSocketMap).filter((userId)=>userId!==undefined))
  socket.on(
    "join-room",
    ({ username, roomId }: { username: string; roomId: string }) => {
      socket.join(roomId);
      console.log(`${username} joined the room ${roomId}.`);
      io.to(roomId).emit("user_joined", {
        sender: username,
        message: `${username} joined the room ${roomId}.`,
      });
    },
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
    delete userSocketMap[id]
    io.emit("get-online-user",Object.keys(userSocketMap))
  });
});

export const getRecieverSocketId=(recieverId:string)=>{
return userSocketMap[recieverId]
}
export default app;
