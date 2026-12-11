import Image from "next/image"

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-canvas"
    >
      <div className="page-shell grid gap-8 pt-10 pb-16 sm:gap-10 sm:pt-12 sm:pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:pt-12 lg:pb-20">
        <div className="max-w-2xl">
          <p className="flex animate-rise items-center gap-3 text-sm font-medium text-action [animation-delay:40ms]">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            Bangladesh by rail
          </p>

          <h1
            id="hero-heading"
            className="mt-5 animate-rise font-display text-[clamp(2.75rem,7vw,5.75rem)] leading-[0.96] tracking-[-0.03em] text-primary [animation-delay:120ms] sm:mt-6"
          >
            Every journey.
            <span className="mt-1 block text-action italic">A new story.</span>
          </h1>

          <p className="mt-6 max-w-[52ch] animate-rise text-base leading-relaxed text-ink-muted [animation-delay:220ms] sm:text-lg">
            From river deltas to tea country, see Bangladesh the way the railway
            does — slowly, through the window. Search simulated journeys,
            compare classes, and follow the booking flow from seat to ticket.
          </p>

          <p className="mt-8 hidden animate-rise text-sm text-ink-muted [animation-delay:300ms] sm:block">
            <span className="font-medium text-primary">
              No payment is taken.
            </span>{" "}
            Every booking on RailConnect is a demonstration.
          </p>
        </div>

        <figure className="relative w-full animate-reveal [animation-delay:160ms]">
          <div
            aria-hidden="true"
            className="absolute -inset-2.5 animate-fade rounded-[2.25rem] border border-gold/35 [animation-delay:500ms] sm:-inset-3"
          />

          <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-brand shadow-float sm:aspect-[16/10] lg:aspect-[4/3]">
            <Image
              src="/images/hero-station.jpg"
              alt="A train waiting beneath the steel arches of a grand station roof."
              fill
              priority
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="object-cover object-[center_58%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-brand/85 via-brand/10 to-transparent"
            />

            <figcaption className="absolute inset-x-0 bottom-0 animate-fade p-5 [animation-delay:700ms] sm:p-7">
              <p className="font-display text-xl leading-snug text-canvas italic sm:text-2xl">
                The quiet before departure.
              </p>
              <p className="mt-1 text-xs text-canvas/75">
                A simulated journey begins here.
              </p>
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  )
}
