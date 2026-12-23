import { Router } from "express";
import { registerUser } from "./user.controller.js";

const userRoutes = Router();

userRoutes.post("/register", registerUser);

export default userRoutes;
