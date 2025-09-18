import { Router } from "express";
import MessageRouter from "./message.routes.js";

import UserRouter from "./user.routes.js";
const api = Router();
api.use("/message", MessageRouter);
api.use("/user", UserRouter);

export default api;
