import type { RequestHandler } from "express";
import { authService } from "../auth/auth.service.js";
import {
  findUsersByFiltersSchema,
  registerUserSchema,
  updateUserSchema,
} from "./user.schema.js";
import { userService } from "./user.service.js";

export const registerUser: RequestHandler = async (req, res) => {
  const input = registerUserSchema.parse(req.body);
  const user = await userService.register(input);

  res.status(201).json({
    status: 201,
    message: "User registered successfully",
    data: user,
  });
};

export const getMyProfile: RequestHandler = async (req, res) => {
  const user = await userService.getMyProfile(req.user!.id);

  res.status(200).json({
    status: 200,
    message: "User profile retrieved successfully",
    data: user,
  });
};

export const findUsersByFilters: RequestHandler = async (req, res) => {
  const filters = findUsersByFiltersSchema.parse(req.query);
  const result = await userService.findUsersByFilters(req.user!.id, filters);

  res.status(200).json({
    status: 200,
    message: "Users retrieved successfully",
    data: result,
  });
};

export const updateUser: RequestHandler = async (req, res) => {
  const input = updateUserSchema.parse(req.body);
  const user = await userService.update(req.user!.id, input);

  res.status(200).json({
    status: 200,
    message: "User updated successfully",
    data: user,
  });
};

export const deleteUser: RequestHandler = async (req, res) => {
  const result = await userService.delete(req.user!.id);
  await authService.logout(req.authToken!);

  res.status(200).json({
    status: 200,
    message: "User deleted successfully",
    data: result,
  });
};
