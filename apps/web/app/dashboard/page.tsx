import type { Metadata } from "next"

import { ProtectedPlaceholder } from "@/components/auth/protected-placeholder"

export const metadata: Metadata = {
  title: "Passenger dashboard — RailConnect",
  description: "Your simulated RailConnect journeys, bookings, and tickets.",
}

export default function DashboardPage() {
  return (
    <ProtectedPlaceholder
      eyebrow="Passenger"
      title="Your journeys"
      description="This protected area is reserved for your bookings, tickets, and profile. It is only reachable by an authenticated passenger account."
    >
      <p className="max-w-2xl rounded-xl border border-hairline bg-surface p-5 text-sm text-ink-muted">
        Booking history, ticket downloads, and profile management will be built
        on this protected foundation in a later milestone. No journey or payment
        data is shown yet.
      </p>
    </ProtectedPlaceholder>
  )
}
