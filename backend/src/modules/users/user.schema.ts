import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .max(72, "Password must contain at most 72 characters")
  .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
    message: "Password is too long",
  });

export const registerUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(24)
    .regex(/^[a-z0-9_]+$/, "Username can only contain letters, numbers and underscores"),
  email: z.string().trim().toLowerCase().email().max(254),
  password: passwordSchema,
});

export const findUsersByFiltersSchema = z.object({
  search: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3)
      .max(24)
      .regex(/^[a-z0-9_]+$/, "Username can only contain letters, numbers and underscores")
      .optional(),
    email: z.string().trim().toLowerCase().email().max(254).optional(),
    password: passwordSchema.optional(),
    avatarUrl: z.string().url().nullable().optional(),
    description: z.string().trim().max(300).optional(),
    statusMessage: z.string().trim().max(80).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type RegisterUserDTO = z.infer<typeof registerUserSchema>;
export type FindUsersByFiltersDTO = z.infer<typeof findUsersByFiltersSchema>;
export type UpdateUserDTO = z.infer<typeof updateUserSchema>;
