import type { Metadata } from "next"
import { Info } from "lucide-react"

import { ExploreBangladesh } from "@/components/home/explore-bangladesh"
import { FinalCta } from "@/components/home/final-cta"
import { Hero } from "@/components/home/hero"
import { PopularRoutes } from "@/components/home/popular-routes"
import { RailwayExperience } from "@/components/home/railway-experience"
import { ServiceHighlights } from "@/components/home/service-highlights"
import { TrainSearch } from "@/components/home/train-search"
import { SiteFooter } from "@/components/layout/site-footer"

export const metadata: Metadata = {
  title: "RailConnect — Every journey. A new story.",
  description:
    "Explore a simulated railway booking experience for Bangladesh. Search journeys, compare seat classes, and see how booking works.",
}

export default function Page() {
  return (
    <>
      <div className="border-b border-hairline/70 bg-surface-secondary/60">
        <div className="page-shell">
          <p className="flex items-start justify-center gap-2 py-2.5 text-center text-xs leading-relaxed text-ink-muted">
            <Info
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-action"
            />
            <span>
              <span className="font-medium text-primary">
                Simulated service.
              </span>{" "}
              Not affiliated with Bangladesh Railway. No official tickets are
              sold.
            </span>
          </p>
        </div>
      </div>

      <Hero />

      <section
        aria-labelledby="train-search-heading"
        className="relative z-10 -mt-10 pb-20 sm:-mt-12 lg:-mt-16 lg:pb-28"
      >
        <div className="page-shell">
          <div className="mx-auto w-full max-w-6xl animate-rise [animation-delay:320ms]">
            <TrainSearch />
          </div>
        </div>
      </section>

      <ServiceHighlights />
      <PopularRoutes />
      <ExploreBangladesh />
      <RailwayExperience />
      <FinalCta />
      <SiteFooter />
    </>
  )
}
