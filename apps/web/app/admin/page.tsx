import type { Metadata } from "next"

import { ProtectedPlaceholder } from "@/components/auth/protected-placeholder"

export const metadata: Metadata = {
  title: "Admin console — RailConnect",
  description: "Platform administration and oversight for the RailConnect demo.",
}

export default function AdminPage() {
  return (
    <ProtectedPlaceholder
      eyebrow="Administrator"
      title="Administration"
      description="This protected area is reserved for platform administration and oversight. It is only reachable by an authenticated administrator account."
    >
      <p className="max-w-2xl rounded-xl border border-hairline bg-surface p-5 text-sm text-ink-muted">
        User, booking, payment, and audit management will be built here in a
        later milestone. Role changes are never available through a public
        endpoint or this placeholder.
      </p>
    </ProtectedPlaceholder>
  )
}
