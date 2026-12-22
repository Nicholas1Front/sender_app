import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { logger } from "../config/logger.js";
import { AppError } from "../shared/errors/AppError.js";
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) { res.status(400).json({ status:"error", code:"VALIDATION_ERROR", message:"Request validation failed", issues:error.issues }); return; }
  if (error instanceof AppError) { res.status(error.statusCode).json({ status:"error", code:error.code, message:error.message }); return; }
  logger.error({ err:error }, "Unhandled application error");
  res.status(500).json({ status:"error", code:"INTERNAL_SERVER_ERROR", message:"An unexpected error occurred" });
};