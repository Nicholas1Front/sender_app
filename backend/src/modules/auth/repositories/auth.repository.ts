import { prisma } from "../../../config/prisma.js";

export const authRepository = {
  findByIdentifier: (identifier: string) =>
    prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        passwordHash: true,
      },
    }),
};
