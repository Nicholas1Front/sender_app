import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuth } from "../auth/auth.context";
import { clearAccessToken } from "../auth/session";
import { userQueryKeys } from "./user.keys";
import { userService } from "./user.service";
import type {
  FindUsersFilters,
  RegisterUserInput,
  UpdateUserInput,
} from "./user.types";

const defaultFilters: FindUsersFilters = {
  page: 1,
  limit: 20,
};

export function useMyProfile(enabled = true) {
  return useQuery({
    queryKey: userQueryKeys.profile(),
    queryFn: userService.getMyProfile,
    enabled,
    retry: false,
  });
}

export function useFindUsersByFilters(filters: FindUsersFilters = defaultFilters) {
  return useQuery({
    queryKey: userQueryKeys.filter(filters),
    queryFn: () => userService.findByFilters(filters),
    placeholderData: keepPreviousData,
  });
}

export function useRegisterUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: RegisterUserInput) => userService.register(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: userQueryKeys.filters(),
      });
    },
  });
}

export function useUpdateMyProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateUserInput) => userService.update(data),
    onSuccess: (user) => {
      queryClient.setQueryData(userQueryKeys.profile(), user);
      void queryClient.invalidateQueries({
        queryKey: userQueryKeys.filters(),
      });
    },
  });
}

export function useDeleteMyAccount() {
  const { setToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: userService.deleteMyAccount,
    onSuccess: () => {
      clearAccessToken();
      setToken(null);
      queryClient.clear();
    },
  });
}
