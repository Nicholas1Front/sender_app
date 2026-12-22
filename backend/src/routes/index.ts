import { Router } from "express";
const router = Router();
router.get("/health", (_req,res) => res.status(200).json({ status:"ok", message:"Sender App API is running" }));
export default router;