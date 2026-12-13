import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

import { AuthSplitLayout } from "@/components/auth/auth-split-layout"
import { RegisterForm } from "@/components/auth/register-form"
import { resolvePostSignInPath, sanitizeReturnPath } from "@/lib/auth-redirects"
import { getServerUser } from "@/lib/auth-server"

export const metadata: Metadata = {
  title: "Create your passenger account — RailConnect",
  description:
    "Create a passenger account for RailConnect's simulated railway booking experience. No official tickets, fares, or payments are involved.",
}

type RegisterPageProps = {
  searchParams: Promise<{ returnTo?: string | string[] }>
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const params = await searchParams
  const returnTo = sanitizeReturnPath(firstValue(params.returnTo))
  const user = await getServerUser()

  // An authenticated visitor does not need a second account. The role comes
  // from the server session, never from this page.
  if (user) {
    redirect(resolvePostSignInPath(user.role, returnTo))
  }

  return (
    <AuthSplitLayout
      kicker="Passenger registration"
      title="Create your passenger account"
      description="One account keeps your simulated bookings, tickets, and journey details together. Registration takes less than a minute."
      footer={
        <p className="text-center text-sm text-ink-muted">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-action underline decoration-gold/60 underline-offset-4 transition-colors duration-200 hover:text-emerald focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 focus-visible:ring-offset-canvas focus-visible:outline-none"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <RegisterForm returnTo={returnTo} />
    </AuthSplitLayout>
  )
}
