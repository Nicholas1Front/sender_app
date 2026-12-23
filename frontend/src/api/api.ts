import axios from "axios";
import { normalizeApiError } from "./api-error";
import { getAccessToken } from "../modules/auth/session";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
  timeout: 10_000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

api.interceptors.response.use(
  (response) => {
    if (import.meta.env.DEV) {
      console.info("[API]", {
        method: response.config.method?.toUpperCase(),
        url: response.config.url,
        status: response.status,
      });
    }

    return response;
  },
  (error: unknown) => {
    const apiError = normalizeApiError(error);

    if (import.meta.env.DEV) {
      const log = apiError.status >= 500 ? console.error : console.warn;

      log("[API]", {
        status: apiError.status,
        code: apiError.code,
        message: apiError.message,
      });
    }

    return Promise.reject(apiError);
  },
);
