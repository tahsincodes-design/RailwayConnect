import Link from "next/link"
import { ArrowRight, TrainFront } from "lucide-react"

import type { DemoRoute } from "@/lib/demo-routes"
import { formatDuration, formatMinorAsBdt } from "@/lib/demo-routes"
import { cn } from "@/lib/utils"

type RouteCardProps = {
  route: DemoRoute
}

export function RouteCard({ route }: RouteCardProps) {
  const featured = route.featured ?? false
  const duration = formatDuration(route.durationMinutes)
  const startingFare = formatMinorAsBdt(route.startingFareMinor)
  const searchHref = `/search?from=${encodeURIComponent(route.fromCode)}&to=${encodeURIComponent(route.toCode)}`

  return (
    <article
      className={cn(
        "group flex h-full flex-col transition-[transform,box-shadow,border-color] duration-300 ease-out motion-safe:hover:-translate-y-1 motion-safe:focus-within:-translate-y-1",
        featured
          ? "rounded-3xl border border-primary/10 bg-primary p-6 text-primary-foreground shadow-soft hover:shadow-float focus-within:shadow-float sm:p-8"
          : "rounded-2xl border border-hairline bg-surface p-5 hover:border-emerald/30 hover:shadow-card focus-within:shadow-card"
      )}
    >
      {featured ? (
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-medium text-gold">Featured route</p>
          <TrainFront aria-hidden="true" className="size-5 text-gold" />
        </div>
      ) : null}

      <h3 className={cn(featured ? "mt-8" : "mt-1")}>
        <span className="sr-only">
          {route.fromName} to {route.toName}
        </span>
        <span
          aria-hidden="true"
          className="flex items-start justify-between gap-5"
        >
          <span>
            <span
              className={cn(
                "block text-xs font-medium",
                featured ? "text-canvas/60" : "text-ink-muted"
              )}
            >
              From
            </span>
            <span
              className={cn(
                "mt-1 block font-heading leading-tight font-semibold tracking-tight",
                featured
                  ? "text-3xl text-canvas sm:text-4xl"
                  : "text-xl text-primary sm:text-2xl"
              )}
            >
              {route.fromName}
            </span>
          </span>
          <span className="text-right">
            <span
              className={cn(
                "block text-xs font-medium",
                featured ? "text-canvas/60" : "text-ink-muted"
              )}
            >
              To
            </span>
            <span
              className={cn(
                "mt-1 block font-heading leading-tight font-semibold tracking-tight",
                featured
                  ? "text-3xl text-canvas sm:text-4xl"
                  : "text-xl text-primary sm:text-2xl"
              )}
            >
              {route.toName}
            </span>
          </span>
        </span>
      </h3>

      {route.description ? (
        <p className="mt-4 max-w-[40ch] text-sm leading-relaxed text-canvas/70">
          {route.description}
        </p>
      ) : null}

      <RouteTrack featured={featured} />

      <dl
        className={cn(
          "mt-5 grid grid-cols-2 gap-4 border-t pt-4",
          featured ? "border-canvas/15" : "border-hairline/80"
        )}
      >
        <div>
          <dt
            className={cn(
              "text-[0.7rem] leading-snug",
              featured ? "text-canvas/60" : "text-ink-muted"
            )}
          >
            Demo duration
          </dt>
          <dd
            className={cn(
              "mt-1 font-heading font-semibold tabular-nums",
              featured ? "text-lg text-canvas" : "text-base text-primary"
            )}
          >
            {duration}
          </dd>
        </div>
        <div>
          <dt
            className={cn(
              "text-[0.7rem] leading-snug",
              featured ? "text-canvas/60" : "text-ink-muted"
            )}
          >
            Demo starting fare
          </dt>
          <dd
            className={cn(
              "mt-1 font-heading font-semibold tabular-nums",
              featured ? "text-lg text-canvas" : "text-base text-primary"
            )}
          >
            {startingFare}
          </dd>
        </div>
      </dl>

      <div className="mt-auto pt-5">
        <Link
          href={searchHref}
          aria-label={`Explore trains from ${route.fromName} to ${route.toName}`}
          className={cn(
            "group/link inline-flex min-h-11 w-fit items-center gap-2.5 rounded-full text-sm font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
            featured
              ? "bg-gold px-4 text-primary hover:bg-canvas focus-visible:ring-gold focus-visible:ring-offset-primary"
              : "text-action hover:text-primary focus-visible:ring-emerald focus-visible:ring-offset-surface"
          )}
        >
          Explore trains
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-300 ease-out motion-safe:group-hover/link:translate-x-0.5 motion-safe:group-focus-visible/link:translate-x-0.5"
          />
        </Link>
      </div>
    </article>
  )
}

function RouteTrack({ featured }: { featured: boolean }) {
  return (
    <div aria-hidden="true" className="relative mt-5 h-5">
      <span
        className={cn(
          "absolute inset-x-0 top-1/2 h-px -translate-y-1/2",
          featured ? "bg-canvas/20" : "bg-hairline"
        )}
      />
      <span
        className={cn(
          "absolute inset-x-0 top-1/2 h-px origin-left -translate-y-1/2 scale-x-0 transition-transform duration-700 ease-out motion-safe:group-hover:scale-x-100 motion-safe:group-focus-within:scale-x-100",
          featured ? "bg-gold" : "bg-emerald/80"
        )}
      />
      <span
        className={cn(
          "absolute top-1/2 left-0 size-2.5 -translate-y-1/2 rounded-full ring-4",
          featured ? "bg-gold ring-primary" : "bg-action ring-surface"
        )}
      />
      <span
        className={cn(
          "absolute top-1/2 right-0 size-2.5 -translate-y-1/2 rounded-full ring-4",
          featured ? "bg-canvas ring-primary" : "bg-primary ring-surface"
        )}
      />
      <span
        className={cn(
          "absolute top-1/2 left-2 flex size-5 -translate-y-1/2 items-center justify-center rounded-full transition-[left] duration-700 ease-out motion-safe:group-hover:left-[calc(100%_-_1.75rem)] motion-safe:group-focus-within:left-[calc(100%_-_1.75rem)]",
          featured
            ? "bg-gold text-primary"
            : "bg-action text-primary-foreground"
        )}
      >
        <ArrowRight className="size-3" strokeWidth={2.2} />
      </span>
    </div>
  )
}
