/**
 * register-schema.ts — Passenger registration form contract
 *
 * Layer:    frontend domain helper (framework-free)
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   - Mirror the documented API-AUTH-01 body shape: { name, email, password }.
 *   - Validate the client-only confirm field without ever submitting it.
 *   - Provide a pure password-strength helper for the inline indicator.
 *
 * Must not
 *   - import React, React Hook Form, Next.js, or any browser API
 *   - add a role, status, price, or ownership field (BR-AUTH-001, SEC-008)
 *   - use the strength helper as an authorisation rule; the API requires 12+
 *
 * Contract: docs/10-api/README.md §3 (API-AUTH-01)
 * Wireframe: docs/12-ui-ux/wireframes.md §3 (P-05)
 */

import { z } from "zod"

export const PASSWORD_MIN_LENGTH = 12
export const PASSWORD_MAX_LENGTH = 128

const nameSchema = z
  .string()
  .trim()
  .min(2, "Enter your full name (at least 2 characters).")
  .max(100, "Name must be 100 characters or fewer.")

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address.")
  .max(254, "Email must be 254 characters or fewer.")

const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters.`)
  .max(
    PASSWORD_MAX_LENGTH,
    `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`
  )

/** Exactly the fields sent to POST /api/v1/auth/register. */
export const registerRequestSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
})

export type RegisterRequest = z.infer<typeof registerRequestSchema>

/** Form schema: the request shape plus a client-only confirmation field. */
export const registerFormSchema = registerRequestSchema
  .extend({
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  })

export type RegisterFormValues = z.infer<typeof registerFormSchema>

export const PASSWORD_STRENGTH_LABELS = [
  "Too short",
  "Weak",
  "Fair",
  "Good",
  "Strong",
] as const

export type PasswordStrengthLabel = (typeof PASSWORD_STRENGTH_LABELS)[number]

export type PasswordStrength = {
  /** 0 bars through 4 bars. */
  score: 0 | 1 | 2 | 3 | 4
  label: PasswordStrengthLabel
  meetsMinimum: boolean
}

/**
 * A descriptive, non-blocking signal. Length alone reaches "Weak"; each
 * additional character class raises the score. The API remains the authority
 * for the minimum length.
 */
export function getPasswordStrength(password: string): PasswordStrength {
  const meetsMinimum = password.length >= PASSWORD_MIN_LENGTH

  if (!meetsMinimum) {
    return { score: 0, label: "Too short", meetsMinimum }
  }

  let points = 1

  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) {
    points += 1
  }

  if (/\d/.test(password)) {
    points += 1
  }

  if (/[^A-Za-z0-9]/.test(password)) {
    points += 1
  }

  const score = Math.min(points, 4) as 1 | 2 | 3 | 4

  return {
    score,
    label: PASSWORD_STRENGTH_LABELS[score],
    meetsMinimum,
  }
}
