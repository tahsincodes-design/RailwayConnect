import type { AuthError } from "@/lib/auth-client"

/**
 * Maps an API auth failure to a safe, useful sign-in message.
 *
 * Server-supplied messages are never rendered directly: the Express API may
 * expose a different contract later, and a transport error must not be shown
 * as raw technical detail. Login failures stay generic so the UI does not
 * confirm whether an account exists (no enumeration).
 */
export function describeSignInError(error: AuthError): string {
  switch (error.code) {
    case "UNAUTHENTICATED":
      return "Email or password is incorrect."
    case "RATE_LIMITED":
      return "Too many attempts. Wait a moment, then try again."
    case "DEPENDENCY_UNAVAILABLE":
      return "Sign-in is temporarily unavailable. Please try again in a moment."
    case "NETWORK_ERROR":
      return "We could not reach the sign-in service. Check your connection and try again."
    case "FORBIDDEN":
      return "Sign-in could not be verified. Refresh the page and try again."
    case "VALIDATION_FAILED":
      return "Check your email and password, then try again."
    default:
      return "Sign-in could not be completed. Please try again."
  }
}
