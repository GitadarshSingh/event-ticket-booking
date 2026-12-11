import { z } from "zod";

/** Rules for POST /api/auth/register */
export const registerSchema = z.object({
  name: z.string({ error: "Name is required" }).trim().min(1, "Name is required"),
  email: z.email("Email must be a valid email address"),
  password: z
    .string({ error: "Password is required" })
    .min(8, "Password must be at least 8 characters"),
});

/** Rules for POST /api/auth/login */
export const loginSchema = z.object({
  email: z.string({ error: "Email is required" }).min(1, "Email is required"),
  password: z.string({ error: "Password is required" }).min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;