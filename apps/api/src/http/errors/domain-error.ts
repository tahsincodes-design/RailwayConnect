/**
 * domain-error.ts — Typed domain error union — PLACEHOLDER
 *
 * Layer:    http/errors
 * Module:   platform (src/http)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define the discriminated union that every service throws and that the
 *   central error handler maps to a status and a stable code. The union is
 *   taken from docs/07-architecture/LLD.md §0:
 *
 *     kind VALIDATION       fields: Record<string, string>   -> 400 VALIDATION_FAILED
 *     kind UNAUTHENTICATED                                   -> 401 UNAUTHENTICATED
 *     kind FORBIDDEN        reason: string                   -> 403 FORBIDDEN
 *     kind NOT_FOUND        resource: string                 -> 404 NOT_FOUND
 *     kind CONFLICT         code: string, detail?: unknown    -> 409 <code>
 *     kind UNPROCESSABLE    code: string, detail?: unknown    -> 422 <code>
 *     kind RATE_LIMITED     retryAfterSeconds: number        -> 429 RATE_LIMITED
 *     kind DEPENDENCY       dependency: string               -> 503 DEPENDENCY_UNAVAILABLE
 *
 * Depends on
 *   src/http/errors/error-codes.ts (the stable code set)
 *
 * Must not
 *   - carry an HTTP status; mapping to a status is the handler's job, so the
 *     domain layer stays transport-agnostic
 *   - carry a raw error, a stack trace, a Prisma error, or a secret in
 *     `detail`
 *   - use `kind` values outside the documented union
 *   - let a service throw a bare string or a generic Error
 *   - encode a 403 where the contract requires a 404 for a foreign resource
 *     (SEC-007)
 *
 * Notes
 *   `CONFLICT.code` and `UNPROCESSABLE.code` must be members of the documented
 *   code catalogue; an unknown code is a programming error, not a new code.
 *
 * Contract: docs/07-architecture/LLD.md §0; AGENTS.md §10.2, §10.3, §12.4;
 *           docs/10-api/README.md §1.3, §1.4
 * Registry: docs/10-api/endpoint-registry.md
 */
