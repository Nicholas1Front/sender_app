import { Router } from "express";
import { authMiddleware } from "../auth/auth.middleware.js";
import {
  deleteUser,
  findUsersByFilters,
  getMyProfile,
  registerUser,
  updateUser,
} from "./user.controller.js";

const userRoutes = Router();

userRoutes.post("/register", registerUser);
userRoutes.get("/get-my-profile", authMiddleware, getMyProfile);
userRoutes.get("/find-users-by-filters", authMiddleware, findUsersByFilters);
userRoutes.patch("/update", authMiddleware, updateUser);
userRoutes.delete("/delete", authMiddleware, deleteUser);

export default userRoutes;
