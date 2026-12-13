import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

import { AuthSplitLayout } from "@/components/auth/auth-split-layout"
import { LoginForm } from "@/components/auth/login-form"
import {
  resolvePostSignInPath,
  sanitizeReturnPath,
} from "@/lib/auth-redirects"
import { getServerUser } from "@/lib/auth-server"

export const metadata: Metadata = {
  title: "Sign in — RailConnect",
  description:
    "Sign in to your simulated RailConnect passenger, operator, or administrator account.",
}

type LoginPageProps = {
  searchParams: Promise<{ returnTo?: string | string[] }>
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams
  const returnTo = sanitizeReturnPath(firstValue(params.returnTo))
  const user = await getServerUser()

  // An authenticated visitor never sees the sign-in form again. The role is
  // read from the server session, not from a client value.
  if (user) {
    redirect(resolvePostSignInPath(user.role, returnTo))
  }

  return (
    <AuthSplitLayout
      kicker="All account types"
      title="Welcome back"
      description="Sign in to manage your simulated journeys, bookings, and tickets. Operators and administrators use the same sign-in."
      footer={
        <p className="text-center text-sm text-ink-muted">
          New to RailConnect?{" "}
          <Link
            href="/register"
            className="font-medium text-action underline decoration-gold/60 underline-offset-4 transition-colors duration-200 hover:text-emerald focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 focus-visible:ring-offset-canvas focus-visible:outline-none"
          >
            Create a passenger account
          </Link>
        </p>
      }
    >
      <LoginForm returnTo={returnTo} />
    </AuthSplitLayout>
  )
}
