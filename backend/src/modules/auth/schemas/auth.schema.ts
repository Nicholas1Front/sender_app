import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(254),
  password: z.string().min(1).max(72),
});

export type LoginDTO = z.infer<typeof loginSchema>;

export const authTokenPayloadSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  username: z.string(),
  email: z.string().email(),
});

export type AuthUser = z.infer<typeof authTokenPayloadSchema>;
