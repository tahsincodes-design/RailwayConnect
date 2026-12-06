/**
 * env.ts — Validated environment schema — PLACEHOLDER
 *
 * Layer:    configuration
 * Module:   platform (src/config)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define one Zod schema for process configuration, parse process.env once at
 *   startup, and fail fast. The failure output names the offending variable
 *   and the reason only; it never prints a value (SEC-002, SEC-003).
 *   Downstream code receives a typed, already-validated object.
 *
 * Provisional variables (names only, never values — AGENTS.md §16)
 *
 *   Non-secret
 *     NODE_ENV
 *     APP_NAME
 *     APP_BASE_URL
 *     WEB_ORIGIN
 *     API_PORT
 *     CORS_ALLOWED_ORIGINS
 *     BETTER_AUTH_URL
 *     BETTER_AUTH_TRUSTED_ORIGINS
 *     SEAT_HOLD_DURATION_MINUTES
 *     MAX_SEATS_PER_BOOKING
 *     PAYMENT_PROVIDER
 *
 *   Secret — never logged, never returned, never echoed in an error
 *     DATABASE_URL
 *     DIRECT_URL              (migrations only; never used at runtime)
 *     BETTER_AUTH_SECRET
 *     PAYMENT_SANDBOX_API_KEY
 *     PAYMENT_WEBHOOK_SECRET
 *     REDIS_URL               (declared but unused until Redis is approved)
 *
 *   Frontend-only, non-secret, not read here
 *     NEXT_PUBLIC_API_BASE_URL
 *
 * Depends on
 *   nothing internal; Zod is the only parser
 *
 * Must not
 *   - print, log, or include a variable value in any error message (SEC-003)
 *   - accept an unknown or misspelled variable silently in production
 *   - default a secret to an empty string or a placeholder that would appear
 *     to work
 *   - read NEXT_PUBLIC_* values, which belong to the web application
 *   - be re-parsed per request; validation happens once at bootstrap
 *
 * Notes
 *   Names are provisional until the scaffold milestone is approved. Adding or
 *   renaming a variable is a configuration change, not an implementation
 *   detail, and must be reflected in .env.example with an empty placeholder.
 *
 * Contract: AGENTS.md §16, §9 SEC-002/SEC-003; docs/13-security/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
