import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../../../config/env.js";
import { AppError } from "../../../shared/errors/AppError.js";
import { authTokenPayloadSchema, type AuthUser } from "../schemas/auth.schema.js";
import { authService } from "../services/auth.service.js";

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      authToken?: string;
    }
  }
}

export const authMiddleware: RequestHandler = async (req, _res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    throw new AppError("Authentication token is required", 401, "TOKEN_REQUIRED");
  }

  const token = authorization.slice(7).trim();

  if (!token) {
    throw new AppError("Authentication token is required", 401, "TOKEN_REQUIRED");
  }

  let decoded: string | JwtPayload;

  try {
    decoded = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new AppError("Invalid or expired token", 401, "INVALID_TOKEN");
  }

  const payload = authTokenPayloadSchema.safeParse(decoded);

  if (!payload.success) {
    throw new AppError("Invalid authentication token", 401, "INVALID_TOKEN");
  }

  if (await authService.isTokenRevoked(token)) {
    throw new AppError("Session has been revoked", 401, "TOKEN_REVOKED");
  }

  req.user = payload.data;
  req.authToken = token;

  next();
};
