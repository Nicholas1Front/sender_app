import type { RequestHandler } from "express";
import { registerUserSchema } from "../schemas/user.schema.js";
import { userService } from "../services/user.service.js";

export const registerUser: RequestHandler = async (req, res) => {
  const input = registerUserSchema.parse(req.body);
  const user = await userService.register(input);

  res.status(201).json({
    status: "success",
    data: user,
  });
};
