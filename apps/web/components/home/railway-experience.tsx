import Image from "next/image"
import Link from "next/link"
import { Armchair, MousePointer2, TicketCheck } from "lucide-react"

import { Reveal } from "@/components/home/reveal"
import { AnimatedArrow } from "@/components/ui/arrow-link"

const EXPERIENCE_POINTS = [
  {
    icon: Armchair,
    title: "Room to settle in",
    description:
      "Compare classes and choose the pace that suits the journey.",
  },
  {
    icon: MousePointer2,
    title: "A seat that suits you",
    description:
      "Pick your place in the coach for the segment you are travelling.",
  },
  {
    icon: TicketCheck,
    title: "One digital thread",
    description:
      "Seat hold, booking and ticket stay together in your account.",
  },
]

export function RailwayExperience() {
  return (
    <section
      aria-labelledby="railway-experience-heading"
      className="relative overflow-hidden bg-brand text-canvas"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent"
      />

      <div className="page-shell py-20 sm:py-24 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16">
          <Reveal className="order-1">
            <figure className="group/photo relative">
              <div
                aria-hidden="true"
                className="absolute -inset-2 rounded-[2rem] border border-gold/25 sm:-inset-3"
              />

              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-brand sm:aspect-[16/10] lg:aspect-[5/4]">
                <Image
                  src="/images/railway-experience.jpg"
                  alt="A sunlit railway platform in Bangladesh, with twin tracks running between blue-roofed canopies."
                  fill
                  sizes="(min-width: 1024px) 48vw, 100vw"
                  className="object-cover object-[center_58%] transition-transform duration-700 ease-out group-hover/photo:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover/photo:scale-100"
                />

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-brand/80 via-transparent to-transparent"
                />

                <figcaption className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <span className="font-display text-lg leading-snug text-canvas italic sm:text-xl">
                    A platform between journeys.
                  </span>
                  <span className="mt-1 block text-xs text-canvas/65">
                    Illustrative photograph.
                  </span>
                </figcaption>
              </div>
            </figure>
          </Reveal>

          <div className="order-2">
            <Reveal>
              <p className="flex items-center gap-3 text-sm font-medium text-gold">
                <span aria-hidden="true" className="h-px w-8 bg-gold/70" />
                On board
              </p>
            </Reveal>

            <Reveal index={1}>
              <h2
                id="railway-experience-heading"
                className="mt-5 max-w-[14ch] font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.02] tracking-[-0.02em] text-canvas"
              >
                The railway experience
              </h2>
            </Reveal>

            <Reveal index={2}>
              <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-canvas/70 sm:text-lg">
                A quieter way to plan a journey. Compare classes, choose a seat
                for your segment, and follow the booking through to a digital
                ticket. Every step here is a simulation.
              </p>
            </Reveal>

            <ul className="mt-8">
              {EXPERIENCE_POINTS.map((point, index) => {
                const Icon = point.icon

                return (
                  <li
                    key={point.title}
                    className="border-t border-canvas/15 first:border-t-0"
                  >
                    <Reveal index={index}>
                      <div className="flex gap-4 py-5">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-gold">
                          <Icon
                            aria-hidden="true"
                            className="size-5"
                            strokeWidth={1.75}
                          />
                        </span>

                        <div>
                          <h3 className="font-heading text-base font-semibold text-canvas">
                            {point.title}
                          </h3>
                          <p className="mt-1 max-w-[42ch] text-sm leading-relaxed text-canvas/70">
                            {point.description}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  </li>
                )
              })}
            </ul>

            <Reveal index={3}>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <Link
                  href="/search"
                  className="group/cta inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-gold px-6 text-sm font-semibold text-brand shadow-soft transition-[background-color,box-shadow,transform] duration-200 hover:bg-gold/90 hover:shadow-card focus-visible:ring-2 focus-visible:ring-canvas focus-visible:ring-offset-2 focus-visible:ring-offset-brand focus-visible:outline-none active:translate-y-px"
                >
                  Find your train
                  <AnimatedArrow className="group-hover/cta:translate-x-1 group-focus-visible/cta:translate-x-1" />
                </Link>

                <p className="max-w-[30ch] text-xs leading-relaxed text-canvas/70">
                  No payment is taken. No official ticket is issued.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
