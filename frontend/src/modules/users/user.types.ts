import type { Pagination } from "../../api/types";

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  avatarUrl: string | null;
  description: string;
  statusMessage: string;
  lastSeenAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserListItem {
  id: string;
  name: string;
  username: string;
  avatarUrl: string | null;
  description: string;
  statusMessage: string;
  createdAt: string;
}

export interface RegisterUserInput {
  name: string;
  username: string;
  email: string;
  password: string;
}

export interface RegisteredUser {
  id: string;
  name: string;
  username: string;
  email: string;
  createdAt: string;
}

export interface UpdateUserInput {
  name?: string;
  username?: string;
  email?: string;
  password?: string;
  avatarUrl?: string | null;
  description?: string;
  statusMessage?: string;
}

export interface FindUsersFilters {
  search?: string;
  page?: number;
  limit?: number;
}

export interface FindUsersResult {
  users: UserListItem[];
  pagination: Pagination;
}

export interface DeleteUserResult {
  id: string;
}
