import type { ReactNode } from "react"

import { requireRole } from "@/lib/require-role"

/**
 * Administrator console layout.
 *
 * Only the ADMIN role may render anything under `/admin`. This is the strictest
 * gate: neither passengers nor operators reach it, and no client value can
 * change the decision.
 */
export default async function AdminLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireRole("/admin")

  return <>{children}</>
}
