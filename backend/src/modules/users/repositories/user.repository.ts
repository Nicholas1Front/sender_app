import { prisma } from "../../../config/prisma.js";

export const userRepository = {
  findByEmailOrUsername: (email: string, username: string) =>
    prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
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
};
