import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "../../api/api-error";
import { userQueryKeys } from "../users/user.keys";
import { userService } from "../users/user.service";
import { clearAccessToken, getAccessToken } from "./session";
import type { AuthUser } from "./auth.types";

export const authProfileQueryKey = userQueryKeys.profile();

interface AuthContextValue {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setToken: (token: string | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(getAccessToken);
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: authProfileQueryKey,
    queryFn: userService.getMyProfile,
    enabled: Boolean(token),
    retry: false,
  });

  useEffect(() => {
    if (profileQuery.error instanceof ApiError && profileQuery.error.status === 401) {
      clearAccessToken();
      setToken(null);
      queryClient.removeQueries({ queryKey: authProfileQueryKey });
    }
  }, [profileQuery.error, queryClient]);

  return (
    <AuthContext.Provider
      value={{
        token,
        user: profileQuery.data ?? null,
        isAuthenticated: Boolean(token),
        isLoading: Boolean(token) && profileQuery.isLoading,
        setToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
