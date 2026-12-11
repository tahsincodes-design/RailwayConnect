import { Info } from "lucide-react"

import { Reveal } from "@/components/home/reveal"
import { RouteCard } from "@/components/home/route-card"
import { DEMO_ROUTES } from "@/lib/demo-routes"

export function PopularRoutes() {
  return (
    <section aria-labelledby="popular-routes-heading" className="bg-canvas">
      <div className="page-shell py-20 sm:py-24 lg:py-28">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2
              id="popular-routes-heading"
              className="font-heading text-3xl leading-tight font-semibold text-primary sm:text-4xl"
            >
              Popular railway routes
            </h2>
            <p className="mt-3 max-w-[54ch] text-base leading-relaxed text-ink-muted">
              Start with five journeys that show the range of the network, from
              the coast to the tea country.
            </p>
          </div>

          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs font-medium text-primary">
            <Info aria-hidden="true" className="size-3.5 text-action" />
            Demonstration fares and timings
          </p>
        </header>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-12 lg:gap-5">
          {DEMO_ROUTES.map((route, index) => (
            <li
              key={route.id}
              className={
                route.featured
                  ? "sm:col-span-2 lg:col-span-6 lg:row-span-2"
                  : "lg:col-span-3"
              }
            >
              <Reveal index={index} className="h-full">
                <RouteCard route={route} />
              </Reveal>
            </li>
          ))}
        </ul>

        <p className="mt-6 max-w-3xl text-xs leading-relaxed text-ink-muted">
          Fares and durations are demonstration values based on typical
          journeys, not live Bangladesh Railway schedules. The server confirms
          times and prices once live schedule data is connected.
        </p>
      </div>
    </section>
  )
}
