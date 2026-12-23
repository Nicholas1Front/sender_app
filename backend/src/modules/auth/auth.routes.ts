import { Router } from "express";
import { login, logout } from "./auth.controller.js";
import { authMiddleware } from "./auth.middleware.js";

const authRoutes = Router();

authRoutes.post("/login", login);
authRoutes.post("/logout", authMiddleware, logout);

export default authRoutes;
