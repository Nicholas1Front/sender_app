import { createHash, randomUUID } from "node:crypto";
import bcrypt from "bcrypt";
import { cache } from "../../config/cache.js";
import { AppError } from "../../shared/errors/AppError.js";
import type {
  FindUsersByFiltersDTO,
  RegisterUserDTO,
  UpdateUserDTO,
} from "./user.schema.js";
import { userRepository } from "./user.repository.js";

const USER_FILTERS_VERSION_KEY = "users:filters:version";
const USER_PROFILE_TTL = 300;
const USER_FILTERS_TTL = 120;

const profileCacheKey = (userId: string) => `users:profile:${userId}`;

const invalidateUserCaches = async (userId: string) => {
  await cache.invalidate(profileCacheKey(userId));
  await cache.set(USER_FILTERS_VERSION_KEY, randomUUID());
};

const isPrismaError = (error: unknown, code: string) =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === code;

export const userService = {
  async register(data: RegisterUserDTO) {
    const existingUser = await userRepository.findByEmailOrUsername(
      data.email,
      data.username,
    );

    if (existingUser) {
      throw new AppError(
        "Email or username is already in use",
        409,
        "USER_ALREADY_EXISTS",
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    let user: Awaited<ReturnType<typeof userRepository.create>>;

    try {
      user = await userRepository.create({
        name: data.name,
        username: data.username,
        email: data.email,
        passwordHash,
      });
    } catch (error) {
      if (isPrismaError(error, "P2002")) {
        throw new AppError(
          "Email or username is already in use",
          409,
          "USER_ALREADY_EXISTS",
        );
      }

      throw error;
    }

    await cache.set(USER_FILTERS_VERSION_KEY, randomUUID());
    return user;
  },

  async getMyProfile(userId: string) {
    return cache.getOrSet(
      profileCacheKey(userId),
      async () => {
        const user = await userRepository.findById(userId);

        if (!user) {
          throw new AppError("User not found", 404, "USER_NOT_FOUND");
        }

        return user;
      },
      USER_PROFILE_TTL,
    );
  },

  async findUsersByFilters(userId: string, filters: FindUsersByFiltersDTO) {
    const version =
      (await cache.get<string>(USER_FILTERS_VERSION_KEY)) ?? "initial";
    const search = filters.search || undefined;
    const cacheHash = createHash("sha256")
      .update(
        JSON.stringify({
          userId,
          search,
          page: filters.page,
          limit: filters.limit,
        }),
      )
      .digest("hex");
    const cacheKey = `users:filters:${version}:${cacheHash}`;

    return cache.getOrSet(
      cacheKey,
      async () => {
        const skip = (filters.page - 1) * filters.limit;
        const [users, total] = await Promise.all([
          userRepository.findManyByFilters(userId, search, skip, filters.limit),
          userRepository.countByFilters(userId, search),
        ]);

        return {
          users,
          pagination: {
            page: filters.page,
            limit: filters.limit,
            total,
            totalPages: Math.ceil(total / filters.limit),
          },
        };
      },
      USER_FILTERS_TTL,
    );
  },

  async update(userId: string, data: UpdateUserDTO) {
    if (data.email || data.username) {
      const existingUser = await userRepository.findConflict(
        data.email,
        data.username,
        userId,
      );

      if (existingUser) {
        throw new AppError(
          "Email or username is already in use",
          409,
          "USER_ALREADY_EXISTS",
        );
      }
    }

    const { password, ...profileData } = data;
    const updateData = {
      ...profileData,
      ...(password ? { passwordHash: await bcrypt.hash(password, 12) } : {}),
    };

    try {
      const user = await userRepository.update(userId, updateData);
      await invalidateUserCaches(userId);
      return user;
    } catch (error) {
      if (isPrismaError(error, "P2002")) {
        throw new AppError(
          "Email or username is already in use",
          409,
          "USER_ALREADY_EXISTS",
        );
      }

      if (isPrismaError(error, "P2025")) {
        throw new AppError("User not found", 404, "USER_NOT_FOUND");
      }

      throw error;
    }
  },

  async delete(userId: string) {
    try {
      const result = await userRepository.delete(userId);
      await invalidateUserCaches(userId);
      return result;
    } catch (error) {
      if (isPrismaError(error, "P2025")) {
        throw new AppError("User not found", 404, "USER_NOT_FOUND");
      }

      if (isPrismaError(error, "P2003")) {
        throw new AppError(
          "User cannot be deleted because they have related records",
          409,
          "USER_HAS_RELATED_RECORDS",
        );
      }

      throw error;
    }
  },
};
