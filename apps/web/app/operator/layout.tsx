import type { ReactNode } from "react"

import { requireRole } from "@/lib/require-role"

/**
 * Operator console layout.
 *
 * Only the OPERATOR role may render anything under `/operator`. Administrators
 * are not implicitly granted operator routes: access is deny-by-default and
 * role lists are explicit in `lib/role-routes.ts`.
 */
export default async function OperatorLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireRole("/operator")

  return <>{children}</>
}
