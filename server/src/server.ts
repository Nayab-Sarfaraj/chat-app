import express, { type Express } from "express";
import connectToDB from "./config/db.js";
import globalErrorHandler from "./middleware/error.js";
import api from "./routes/index.js";
import cors from "cors";
import http from "http";
import { initSocket } from "./config/socket.js";
import "dotenv/config";
await connectToDB();
const app: Express = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors({ origin: "*", credentials: true }));
app.use("/api", api);
app.use(globalErrorHandler);

export const server = http.createServer(app);
initSocket(server);
export default app;
