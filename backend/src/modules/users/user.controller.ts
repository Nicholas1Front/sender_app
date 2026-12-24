import type { RequestHandler } from "express";
import { authService } from "../auth/auth.service.js";
import {
  getAuthenticatedToken,
  getAuthenticatedUserId,
} from "../auth/auth.middleware.js";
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
  const userId = getAuthenticatedUserId(req);
  const user = await userService.getMyProfile(userId);

  res.status(200).json({
    status: 200,
    message: "User profile retrieved successfully",
    data: user,
  });
};

export const findUsersByFilters: RequestHandler = async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const filters = findUsersByFiltersSchema.parse(req.query);
  const result = await userService.findUsersByFilters(userId, filters);

  res.status(200).json({
    status: 200,
    message: "Users retrieved successfully",
    data: result,
  });
};

export const updateUser: RequestHandler = async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const input = updateUserSchema.parse(req.body);
  const user = await userService.update(userId, input);

  res.status(200).json({
    status: 200,
    message: "User updated successfully",
    data: user,
  });
};

export const deleteUser: RequestHandler = async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const token = getAuthenticatedToken(req);
  const result = await userService.delete(userId);
  await authService.logout(token);

  res.status(200).json({
    status: 200,
    message: "User deleted successfully",
    data: result,
  });
};
