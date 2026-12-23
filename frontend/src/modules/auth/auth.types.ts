import type { UserProfile } from "../users/user.types";

export interface LoginCredentials {
  identifier: string;
  password: string;
}

export type AuthUser = UserProfile;

export interface LoginResult {
  user: Pick<UserProfile, "id" | "name" | "username" | "email">;
  token: string;
}
