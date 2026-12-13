import type { Metadata } from "next"

import { ProtectedPlaceholder } from "@/components/auth/protected-placeholder"

export const metadata: Metadata = {
  title: "Operator console — RailConnect",
  description: "Operational tools for schedules, trips, and seat inventory.",
}

export default function OperatorPage() {
  return (
    <ProtectedPlaceholder
      eyebrow="Operator"
      title="Operations console"
      description="This protected area is reserved for schedule, trip, and seat-inventory operations. It is only reachable by an authenticated operator account."
    >
      <p className="max-w-2xl rounded-xl border border-hairline bg-surface p-5 text-sm text-ink-muted">
        Train, route, and trip management will be built on this protected
        foundation in a later milestone. The simulator sells no official
        tickets.
      </p>
    </ProtectedPlaceholder>
  )
}
