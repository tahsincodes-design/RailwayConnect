import {
  House,
  Route,
  Search,
  Ticket,
  UserRound,
  type LucideIcon,
} from "lucide-react"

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

export const ACCOUNT_NAV: AccountNavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: House,
  },
  {
    // Tickets are listed with bookings until a dedicated tickets route is
    // approved. This is an approved destination, not a new route.
    label: "My Tickets",
    href: "/dashboard/bookings",
    icon: Ticket,
  },
  {
    label: "Profile",
    href: "/dashboard/profile",
    icon: UserRound,
  },
]
