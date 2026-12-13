import {
  House,
  LayoutDashboard,
  QrCode,
  Route,
  Search,
  ShieldCheck,
  Ticket,
  TrainFront,
  type LucideIcon,
} from "lucide-react"

import type { UserRole } from "@/lib/auth-client"
import { ROLE_HOME_PATHS } from "@/lib/role-routes"

export type NavItem = {
  label: string
  href: string
  icon: LucideIcon
  isActive: (pathname: string) => boolean
}

export type AccountNavItem = {
  label: string
  href: string
  icon: LucideIcon
}

export const PRIMARY_NAV: NavItem[] = [
  {
    label: "Home",
    href: "/",
    icon: House,
    isActive: (pathname) => pathname === "/",
  },
  {
    label: "Find Trains",
    href: "/search",
    icon: Search,
    isActive: (pathname) =>
      pathname.startsWith("/search") || pathname.startsWith("/trips"),
  },
  {
    // No public /routes page is approved yet. Keep the required entry on the
    // approved search surface rather than inventing a route.
    label: "Routes",
    href: "/search",
    icon: Route,
    isActive: () => false,
  },
  {
    label: "My Bookings",
    href: "/dashboard/bookings",
    icon: Ticket,
    isActive: (pathname) =>
      pathname.startsWith("/dashboard/bookings") ||
      pathname.startsWith("/bookings"),
  },
]

/** Human-readable role names. Never derived from a client value. */
export const ROLE_LABELS: Record<UserRole, string> = {
  PASSENGER: "Passenger",
  OPERATOR: "Operator",
  ADMIN: "Administrator",
}

/** Label for each role's own dashboard entry point. */
const ROLE_HOME_LABELS: Record<UserRole, string> = {
  PASSENGER: "Passenger dashboard",
  OPERATOR: "Operator console",
  ADMIN: "Admin console",
}

const ROLE_HOME_ICONS: Record<UserRole, LucideIcon> = {
  PASSENGER: LayoutDashboard,
  OPERATOR: TrainFront,
  ADMIN: ShieldCheck,
}

/**
 * The role home link. It is the only navigation entry every role receives and
 * it always points at the role's own protected section (`lib/role-routes.ts`),
 * never at another role's area.
 */
export function roleHomeNav(role: UserRole): AccountNavItem {
  return {
    label: ROLE_HOME_LABELS[role],
    href: ROLE_HOME_PATHS[role],
    icon: ROLE_HOME_ICONS[role],
  }
}

/**
 * Passenger-only account links. Bookings and tickets share the approved
 * `/dashboard/bookings` destination until a dedicated tickets route exists; a
 * profile link is omitted because no approved profile route exists yet.
 */
export const PASSENGER_ACCOUNT_NAV: readonly AccountNavItem[] = [
  {
    label: "My bookings",
    href: "/dashboard/bookings",
    icon: Ticket,
  },
  {
    label: "My tickets",
    href: "/dashboard/bookings",
    icon: QrCode,
  },
]

export function accountNavForRole(role: UserRole): readonly AccountNavItem[] {
  return role === "PASSENGER" ? PASSENGER_ACCOUNT_NAV : []
}
