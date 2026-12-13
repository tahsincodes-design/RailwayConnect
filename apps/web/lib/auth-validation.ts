import { z } from "zod"

/**
 * Client-side sign-in schema. It mirrors the public contract of
 * POST /api/v1/auth/login without copying the server's length policy into
 * the UI: an existing password is only checked for presence client-side, and
 * the API remains authoritative.
 */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .email("Enter a valid email address.")
    .max(254, "Email must be at most 254 characters."),
  password: z
    .string()
    .min(1, "Enter your password.")
    .max(128, "Password must be at most 128 characters."),
})

export type LoginValues = z.infer<typeof loginSchema>
