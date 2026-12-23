import bcrypt from "bcrypt";
import { AppError } from "../../../shared/errors/AppError.js";
import type { RegisterUserDTO } from "../schemas/user.schema.js";
import { userRepository } from "../repositories/user.repository.js";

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

    try {
      return await userRepository.create({
        name: data.name,
        username: data.username,
        email: data.email,
        passwordHash,
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
      ) {
        throw new AppError(
          "Email or username is already in use",
          409,
          "USER_ALREADY_EXISTS",
        );
      }

      throw error;
    }
  },
};
