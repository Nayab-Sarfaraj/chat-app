import { Router } from "express";
import { getMessages, sendMessage } from "../controller/message.controller.js";
import { isAuthenticated } from "../middleware/auth.js";

const router = Router();
router.get("/:id", isAuthenticated, getMessages);
router.post("/send/:id", isAuthenticated, sendMessage);

export default router;
