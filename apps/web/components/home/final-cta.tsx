import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Reveal } from "@/components/home/reveal"

export function FinalCta() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative overflow-hidden border-t border-canvas/10 bg-brand text-canvas"
    >
      <div className="page-shell relative z-10 py-20 sm:py-24 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-end lg:gap-16">
          <div>
            <Reveal>
              <h2
                id="final-cta-heading"
                className="max-w-[16ch] font-display text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.98] tracking-[-0.025em] text-canvas"
              >
                Your next journey awaits.
              </h2>
            </Reveal>

            <Reveal index={1}>
              <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-canvas/70 sm:text-lg">
                Choose a route, compare classes, and follow the booking from seat
                hold to digital ticket. Every step is a simulation.
              </p>
            </Reveal>
          </div>

          <Reveal index={2} className="lg:justify-self-end">
            <Link
              href="/search"
              className="group/cta inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg bg-gold px-6 py-3 text-sm font-semibold text-brand shadow-soft transition-[background-color,box-shadow,transform] duration-200 hover:bg-gold/90 hover:shadow-card focus-visible:ring-2 focus-visible:ring-canvas focus-visible:ring-offset-2 focus-visible:ring-offset-brand focus-visible:outline-none active:translate-y-px motion-reduce:transition-none"
            >
              Find your train
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-300 ease-out group-hover/cta:translate-x-1 group-focus-visible/cta:translate-x-1 motion-reduce:transition-none"
              />
            </Link>

            <p className="mt-4 max-w-[28ch] text-xs leading-relaxed text-canvas/65">
              No payment is taken. No official ticket is issued.
            </p>
          </Reveal>
        </div>
      </div>

      <TrackPattern />
    </section>
  )
}

function TrackPattern() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-4 h-14 sm:bottom-6"
    >
      <div className="relative mx-auto h-full max-w-[90rem]">
        <div
          className="absolute inset-x-0 top-1/2 h-8 -translate-y-1/2 opacity-25"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to right, var(--color-gold) 0, var(--color-gold) 1px, transparent 1px, transparent 48px)",
          }}
        />

        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-[7px] bg-gold/45" />
        <div className="absolute inset-x-0 top-1/2 h-px translate-y-[7px] bg-gold/45" />

        <span className="absolute top-1/2 left-[14%] size-1.5 -translate-y-1/2 rounded-full bg-gold/80 ring-4 ring-brand" />
        <span className="absolute top-1/2 left-[58%] size-1.5 -translate-y-1/2 rounded-full bg-gold/80 ring-4 ring-brand" />
        <span className="absolute top-1/2 left-[88%] size-1.5 -translate-y-1/2 rounded-full bg-gold/80 ring-4 ring-brand" />
      </div>
    </div>
  )
}
