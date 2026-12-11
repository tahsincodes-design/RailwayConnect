/**
 * Demonstration routes for the homepage.
 *
 * `GET /search/trips` (the optional homepage preview) and the catalog modules
 * are not implemented yet, so no live route, fare, or schedule data exists.
 * These records reuse `DEMO_STATIONS` for names and codes and keep every value
 * an integer in poisha, per BR-013. Replace this module with a server-side
 * fetch when the search API lands.
 */
import { DEMO_STATIONS } from "@/lib/demo-stations"

export type DemoRoute = {
  id: string
  fromCode: string
  toCode: string
  fromName: string
  toName: string
  durationMinutes: number
  startingFareMinor: number
  featured?: boolean
  description?: string
}

type RouteSeed = Omit<DemoRoute, "fromName" | "toName">

const ROUTE_SEEDS: RouteSeed[] = [
  {
    id: "dhaka-chattogram",
    fromCode: "DHKA",
    toCode: "CTG",
    durationMinutes: 340,
    startingFareMinor: 65_000,
    featured: true,
    description:
      "The coastal run south, finishing beside the Bay of Bengal.",
  },
  {
    id: "dhaka-sylhet",
    fromCode: "DHKA",
    toCode: "SYLT",
    durationMinutes: 390,
    startingFareMinor: 51_000,
  },
  {
    id: "dhaka-rajshahi",
    fromCode: "DHKA",
    toCode: "RJSH",
    durationMinutes: 320,
    startingFareMinor: 54_500,
  },
  {
    id: "dhaka-khulna",
    fromCode: "DHKA",
    toCode: "KLNA",
    durationMinutes: 430,
    startingFareMinor: 63_000,
  },
  {
    id: "dhaka-coxs-bazar",
    fromCode: "DHKA",
    toCode: "CXBZ",
    durationMinutes: 630,
    startingFareMinor: 79_500,
  },
]

function stationName(code: string): string {
  return DEMO_STATIONS.find((station) => station.code === code)?.name ?? code
}

export const DEMO_ROUTES: DemoRoute[] = ROUTE_SEEDS.map((seed) => ({
  ...seed,
  fromName: stationName(seed.fromCode),
  toName: stationName(seed.toCode),
}))

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  return remainingMinutes === 0
    ? `${hours}h`
    : `${hours}h ${String(remainingMinutes).padStart(2, "0")}m`
}

export function formatMinorAsBdt(amountMinor: number): string {
  return `৳${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Math.round(amountMinor / 100))}`
}
