import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authService } from "./auth.service";
import { authProfileQueryKey, useAuth } from "./auth.context";
import { clearAccessToken, saveAccessToken } from "./session";
import type { LoginCredentials } from "./auth.types";

export function useLogin() {
  const { setToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      authService.login(credentials),
    onSuccess: ({ token }) => {
      saveAccessToken(token);
      setToken(token);
      void queryClient.invalidateQueries({ queryKey: authProfileQueryKey });
    },
  });
}

export function useLogout() {
  const { setToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.logout,
    onSettled: () => {
      clearAccessToken();
      setToken(null);
      queryClient.clear();
    },
  });
}
