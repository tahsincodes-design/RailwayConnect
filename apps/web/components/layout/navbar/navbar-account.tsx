"use client"

/**
 * navbar-account.tsx — Desktop account area
 *
 * Layer:    presentation
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Render the one account state the verified session supports: skeleton while
 *   unknown, sign-in/register while signed out, and the account menu while
 *   signed in. The state comes from `AuthSessionProvider`, which is seeded by
 *   the server and updated by real auth responses.
 *
 * Must not
 *   - invent a signed-in user or role
 *   - decide route authorization
 */

import Link from "next/link"

import { NavbarAccountSkeleton } from "@/components/layout/navbar/navbar-skeleton"
import { UserMenu } from "@/components/layout/navbar/user-menu"
import { buttonVariants } from "@/components/ui/button"
import { useAuthSession } from "@/lib/auth-session-provider"
import { cn } from "@/lib/utils"

export function NavbarAccount() {
  const { status, user } = useAuthSession()

  if (status === "loading") {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="flex items-center"
      >
        <span className="sr-only">Checking your session</span>
        <NavbarAccountSkeleton />
      </div>
    )
  }

  if (status === "authenticated" && user) {
    return <UserMenu user={user} />
  }

  return (
    <>
      <Link
        href="/login"
        className={cn(
          buttonVariants({ variant: "ghost" }),
          "h-11 rounded-lg px-4 text-sm font-medium text-ink transition-colors duration-200 hover:bg-secondary/70 hover:text-brand"
        )}
      >
        Sign in
      </Link>
      <Link
        href="/register"
        className={cn(
          buttonVariants(),
          "h-11 rounded-lg px-5 text-sm font-medium"
        )}
      >
        Create account
      </Link>
    </>
  )
}
