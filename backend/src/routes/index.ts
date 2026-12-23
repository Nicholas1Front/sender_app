import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes.js";
import userRoutes from "../modules/users/user.routes.js";

const router = Router();

router.get("/health", (_req, res) =>
  res.status(200).json({
    status: 200,
    message: "Sender App API is running",
  }),
);

router.use("/auth", authRoutes);
router.use("/users", userRoutes);

export default router;
