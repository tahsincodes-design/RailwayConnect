import type { ReactNode } from "react"

import { requireRole } from "@/lib/require-role"

/**
 * Passenger dashboard layout.
 *
 * The guard is the authoritative gate for every route under `/dashboard`.
 * A non-passenger or unauthenticated visitor is redirected before any child
 * renders. The proxy check is only an optimistic fast path.
 */
export default async function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireRole("/dashboard")

  return <>{children}</>
}
