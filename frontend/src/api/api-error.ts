import axios from "axios";
import type { ApiErrorResponse } from "./types";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export const normalizeApiError = (error: unknown): ApiError => {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const response = error.response;

    if (response?.data) {
      return new ApiError(
        response.data.message || "The request could not be completed",
        response.status,
        response.data.code || "API_ERROR",
      );
    }

    if (error.code === "ECONNABORTED") {
      return new ApiError("The server took too long to respond", 408, "REQUEST_TIMEOUT");
    }

    return new ApiError(
      "Unable to connect to the server",
      0,
      "NETWORK_ERROR",
    );
  }

  if (error instanceof Error) {
    return new ApiError(error.message, 0, "UNKNOWN_ERROR");
  }

  return new ApiError("An unexpected error occurred", 0, "UNKNOWN_ERROR");
};
