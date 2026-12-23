import type { FindUsersFilters } from "./user.types";

export const userQueryKeys = {
  all: ["users"] as const,
  profile: () => [...userQueryKeys.all, "profile"] as const,
  filters: () => [...userQueryKeys.all, "filters"] as const,
  filter: (filters: FindUsersFilters) =>
    [...userQueryKeys.filters(), filters] as const,
};
