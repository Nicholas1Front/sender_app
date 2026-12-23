import { Router } from "express";
import authRoutes from "../modules/auth/routes/auth.routes.js";
import userRoutes from "../modules/users/routes/user.routes.js";

const router = Router();

router.get("/health", (_req, res) =>
  res.status(200).json({
    status: "ok",
    message: "Sender App API is running",
  }),
);

router.use("/auth", authRoutes);
router.use("/user", userRoutes);

export default router;
