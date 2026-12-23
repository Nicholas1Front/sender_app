import { prisma } from "../../config/prisma.js";

const publicUserFields = {
  id: true,
  name: true,
  username: true,
  avatarUrl: true,
  description: true,
  statusMessage: true,
  createdAt: true,
} as const;

const profileFields = {
  id: true,
  name: true,
  username: true,
  email: true,
  avatarUrl: true,
  description: true,
  statusMessage: true,
  lastSeenAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const userRepository = {
  findByEmailOrUsername: (email: string, username: string) =>
    prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
      select: { id: true },
    }),

  findConflict: (email: string | undefined, username: string | undefined, userId: string) =>
    prisma.user.findFirst({
      where: {
        id: { not: userId },
        OR: [
          ...(email ? [{ email }] : []),
          ...(username ? [{ username }] : []),
        ],
      },
      select: { id: true },
    }),

  create: (data: {
    name: string;
    username: string;
    email: string;
    passwordHash: string;
  }) =>
    prisma.user.create({
      data,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        createdAt: true,
      },
    }),

  findById: (id: string) =>
    prisma.user.findUnique({
      where: { id },
      select: profileFields,
    }),

  findManyByFilters: (
    userId: string,
    search: string | undefined,
    skip: number,
    take: number,
  ) =>
    prisma.user.findMany({
      where: {
        id: { not: userId },
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" as const } },
                { username: { contains: search, mode: "insensitive" as const } },
              ],
            }
          : {}),
      },
      skip,
      take,
      orderBy: { name: "asc" },
      select: publicUserFields,
    }),

  countByFilters: (userId: string, search: string | undefined) =>
    prisma.user.count({
      where: {
        id: { not: userId },
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" as const } },
                { username: { contains: search, mode: "insensitive" as const } },
              ],
            }
          : {}),
      },
    }),

  update: (
    id: string,
    data: {
      name?: string;
      username?: string;
      email?: string;
      passwordHash?: string;
      avatarUrl?: string | null;
      description?: string;
      statusMessage?: string;
    },
  ) =>
    prisma.user.update({
      where: { id },
      data,
      select: profileFields,
    }),

  delete: (id: string) =>
    prisma.user.delete({
      where: { id },
      select: { id: true },
    }),
};
