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

export type RegisterUserDTO = z.infer<typeof registerUserSchema>;
