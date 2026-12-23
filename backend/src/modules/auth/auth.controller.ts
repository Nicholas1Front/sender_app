import type { RequestHandler } from "express";
import { loginSchema } from "./auth.schema.js";
import { authService } from "./auth.service.js";

export const login: RequestHandler = async (req, res) => {
  const input = loginSchema.parse(req.body);
  const result = await authService.login(input);

  res.status(200).json({
    status: 200,
    message: "Login successful",
    data: result,
  });
};

export const logout: RequestHandler = async (req, res) => {
  await authService.logout(req.authToken!);

  res.status(200).json({
    status: 200,
    message: "Logout successful",
  });
};
