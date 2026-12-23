import { api } from "../../api/api";
import type { ApiResponse } from "../../api/types";
import type {
  DeleteUserResult,
  FindUsersFilters,
  FindUsersResult,
  RegisteredUser,
  RegisterUserInput,
  UpdateUserInput,
  UserProfile,
} from "./user.types";

export const userService = {
  async register(data: RegisterUserInput): Promise<RegisteredUser> {
    const response = await api.post<ApiResponse<RegisteredUser>>(
      "/users/register",
      data,
    );

    return response.data.data;
  },

  async getMyProfile(): Promise<UserProfile> {
    const response = await api.get<ApiResponse<UserProfile>>(
      "/users/get-my-profile",
    );

    return response.data.data;
  },

  async findByFilters(filters: FindUsersFilters): Promise<FindUsersResult> {
    const response = await api.get<ApiResponse<FindUsersResult>>(
      "/users/find-users-by-filters",
      { params: filters },
    );

    return response.data.data;
  },

  async update(data: UpdateUserInput): Promise<UserProfile> {
    const response = await api.patch<ApiResponse<UserProfile>>(
      "/users/update",
      data,
    );

    return response.data.data;
  },

  async deleteMyAccount(): Promise<DeleteUserResult> {
    const response = await api.delete<ApiResponse<DeleteUserResult>>(
      "/users/delete",
    );

    return response.data.data;
  },
};
