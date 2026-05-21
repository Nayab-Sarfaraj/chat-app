import { Router } from "express";
import {
  deleteUser,
  getAllUser,
  getMe,
  register,
  updateBio,
} from "../controller/user.controller.js";
import { isAuthenticated } from "../middleware/auth.js";

const router = Router();
router.post("/register", register);
router.delete("/", deleteUser).patch("/", isAuthenticated, updateBio).get("/", isAuthenticated, getMe)
router.get("/get-all-user",getAllUser)


export default router;
