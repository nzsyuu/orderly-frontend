import { z } from "zod";
import type { AuthUser } from "../types/user";

export const authUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(["ROLE_USER", "ROLE_ADMIN"]),
});

export function parseAuthUser(data: unknown): AuthUser {
  return authUserSchema.parse(data);
}
