import type { RequestHandler } from "express";
import { loginSchema } from "../schemas/auth.schema.js";
import { authService } from "../services/auth.service.js";

export const login: RequestHandler = async (req, res) => {
  const input = loginSchema.parse(req.body);
  const result = await authService.login(input);

  res.status(200).json({
    status: "success",
    data: result,
  });
};

export const logout: RequestHandler = async (req, res) => {
  await authService.logout(req.authToken!);

  res.status(200).json({
    status: "success",
    message: "Logged out successfully",
  });
};
