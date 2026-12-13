import type { Metadata } from "next"

import { ProtectedPlaceholder } from "@/components/auth/protected-placeholder"

export const metadata: Metadata = {
  title: "My bookings — RailConnect",
  description: "Your simulated RailConnect bookings and tickets.",
}

/**
 * Protected bookings placeholder.
 *
 * The navbar links passengers here for bookings and tickets. The real list is a
 * later milestone; this page exists so the account menu never sends a passenger
 * to a 404, and the `/dashboard` layout guard already protects it.
 */
export default function BookingsPage() {
  return (
    <ProtectedPlaceholder
      eyebrow="Passenger"
      title="My bookings and tickets"
      description="Your simulated bookings and their digital tickets will appear here. This protected area is only reachable by an authenticated passenger account."
    >
      <p className="max-w-2xl rounded-xl border border-hairline bg-surface p-5 text-sm text-ink-muted">
        Booking history and ticket downloads are not built yet. No booking or
        payment data is shown until that milestone is approved.
      </p>
    </ProtectedPlaceholder>
  )
}
