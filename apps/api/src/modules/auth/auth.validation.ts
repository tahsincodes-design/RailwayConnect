/**
 * auth.validation.ts — Auth module — VALIDATION
 *
 * Layer:    validation
 * Module:   auth
 * Status:   Implemented (M04 — email/password authentication foundation)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Strict Zod schemas for the documented registration and login bodies.
 *   Unknown fields, including `role` and `status`, are rejected rather than
 *   silently ignored (SEC-005, SEC-008).
 *
 * HTTP surface
 *   POST /auth/register | public | API-AUTH-01
 *   POST /auth/login    | public | API-AUTH-02
 *
 * Must not
 *   - accept a role, status, price, or ownership claim
 *   - decide HTTP status codes or error codes
 *
 * Rules: SEC-005, SEC-008
 * Contract: docs/10-api/README.md §3 (API-AUTH-01, API-AUTH-02)
 * Registry: docs/10-api/endpoint-registry.md
 */

import { z } from "zod";

const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters.")
  .max(100, "Name must be at most 100 characters.");

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address.")
  .max(254, "Email must be at most 254 characters.");

const registrationPasswordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters.")
  .max(128, "Password must be at most 128 characters.");

export const registerSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: registrationPasswordSchema,
  })
  .strict();

export const loginSchema = z
  .object({
    email: emailSchema,
    // Login must not reveal the registration length policy to an attacker.
    password: z.string().min(1).max(128),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
