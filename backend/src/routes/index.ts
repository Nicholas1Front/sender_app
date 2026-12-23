import { Router } from "express";
import userRoutes from "../modules/users/routes/user.routes.js";

const router = Router();

router.get("/health", (_req, res) =>
  res.status(200).json({
    status: "ok",
    message: "Sender App API is running",
  }),
);

router.use("/user", userRoutes);

export default router;
