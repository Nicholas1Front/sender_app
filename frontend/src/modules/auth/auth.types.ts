export interface LoginCredentials {
  identifier: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  avatarUrl: string | null;
  description: string | null;
  statusMessage: string | null;
  lastSeenAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResult {
  user: Pick<AuthUser, "id" | "name" | "username" | "email">;
  token: string;
}
