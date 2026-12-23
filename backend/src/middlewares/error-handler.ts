import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { AppError } from "../shared/errors/AppError.js";

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  req,
  res,
  next,
) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const isAppError = error instanceof AppError;
  const isZodError = error instanceof ZodError;
  const isInvalidJson =
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400;

  const statusCode = isAppError
    ? error.statusCode
    : isZodError || isInvalidJson
      ? 400
      : 500;

  const code = isAppError
    ? error.code
    : isZodError
      ? "VALIDATION_ERROR"
      : isInvalidJson
        ? "INVALID_JSON"
        : "INTERNAL_SERVER_ERROR";

  const message = isAppError || isInvalidJson
    ? error.message
    : isZodError
      ? "Request validation failed"
      : env.NODE_ENV === "production"
        ? "An unexpected error occurred"
        : error instanceof Error
          ? error.message
          : String(error);

  const logContext = {
    err: error,
    statusCode,
    code,
    method: req.method,
    path: req.originalUrl,
  };

  if (statusCode >= 500) {
    logger.error(logContext, "Request failed");
  } else {
    logger.warn(logContext, "Request rejected");
  }

  res.status(statusCode).json({
    status: "error",
    code,
    message,
    ...(isZodError ? { issues: error.issues } : {}),
  });
};
