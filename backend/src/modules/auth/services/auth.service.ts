import { createHash } from "node:crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../../../config/env.js";
import { redis } from "../../../config/redis.js";
import { AppError } from "../../../shared/errors/AppError.js";
import type { LoginDTO } from "../schemas/auth.schema.js";
import { authRepository } from "../repositories/auth.repository.js";

const getRevokedTokenKey = (token: string) =>
  `auth:revoked:${createHash("sha256").update(token).digest("hex")}`;

export const authService = {
  async login(data: LoginDTO) {
    const identifier = data.identifier.toLowerCase();
    const user = await authRepository.findByIdentifier(identifier);

    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
      throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");
    }

    const token = jwt.sign(
      {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
      },
      env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    return {
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
      },
      token,
    };
  },

  async logout(token: string) {
    const decoded = jwt.decode(token);

    if (!decoded || typeof decoded === "string" || !decoded.exp) {
      return;
    }

    const expiresIn = decoded.exp - Math.floor(Date.now() / 1000);

    if (expiresIn > 0) {
      await redis.set(getRevokedTokenKey(token), "1", { EX: expiresIn });
    }
  },

  async isTokenRevoked(token: string) {
    return (await redis.exists(getRevokedTokenKey(token))) > 0;
  },
};
