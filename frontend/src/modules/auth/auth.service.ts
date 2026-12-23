import { api } from "../../api/api";
import type { ApiResponse } from "../../api/types";
import type { LoginCredentials, LoginResult } from "./auth.types";

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResult> {
    const response = await api.post<ApiResponse<LoginResult>>(
      "/auth/login",
      credentials,
    );

    return response.data.data;
  },

  async logout(): Promise<void> {
    await api.post("/auth/logout");
  },
};
