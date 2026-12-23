import { Router } from "express";
import { login, logout } from "../controllers/auth.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const authRoutes = Router();

authRoutes.post("/login", login);
authRoutes.post("/logout", authMiddleware, logout);

export default authRoutes;
