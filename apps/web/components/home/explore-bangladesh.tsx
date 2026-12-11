import { Reveal } from "@/components/home/reveal"
import { ArrowLink } from "@/components/ui/arrow-link"
import {
  DestinationCard,
  type Destination,
} from "@/components/home/destination-card"

const DESTINATIONS: Destination[] = [
  {
    name: "Chattogram",
    code: "CTG",
    description:
      "Harbour air, steep green hills and the road into the Chittagong Hill Tracts.",
    image: "/images/destination-chattogram.jpg",
    imageAlt:
      "Green hill ridges beneath a wide cloudy sky in the Chittagong Hill Tracts.",
    imagePosition: "object-[center_55%]",
  },
  {
    name: "Sylhet",
    code: "SYLT",
    description:
      "Tea terraces, wetlands and a slower pace in the north-east.",
    image: "/images/destination-sylhet.jpg",
    imageAlt:
      "A stepped path climbing through trees and tea gardens in Sylhet.",
    imagePosition: "object-[center_45%]",
  },
  {
    name: "Cox's Bazar",
    code: "CXBZ",
    description:
      "An open horizon and long sand where the day ends over the water.",
    image: "/images/destination-coxs-bazar.jpg",
    imageAlt:
      "The sun setting over the sea at Cox's Bazar, with small boats on the horizon.",
    imagePosition: "object-[center_60%]",
  },
  {
    name: "Rajshahi",
    code: "RJSH",
    description:
      "River markets, mango orchards and wide Padma light in the north-west.",
    image: "/images/destination-rajshahi.jpg",
    imageAlt:
      "Wooden boats loaded with guavas moving through a tree-lined canal.",
    imagePosition: "object-[center_55%]",
  },
  {
    name: "Khulna",
    code: "KLNA",
    description:
      "Mangrove waterways and quiet channels at the edge of the Sundarbans.",
    image: "/images/destination-khulna.jpg",
    imageAlt:
      "A calm mangrove-lined channel in the Sundarbans, Khulna.",
    imagePosition: "object-[center_55%]",
  },
]

export function ExploreBangladesh() {
  return (
    <section
      aria-labelledby="explore-bangladesh-heading"
      className="bg-canvas pt-16 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28"
    >
      <div className="page-shell">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12">
          <div className="max-w-2xl">
            <Reveal>
              <p className="flex items-center gap-3 text-sm font-medium text-action">
                <span aria-hidden="true" className="h-px w-8 bg-gold" />
                Destinations
              </p>
            </Reveal>

            <Reveal index={1}>
              <h2
                id="explore-bangladesh-heading"
                className="mt-5 font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.02] tracking-[-0.02em] text-primary"
              >
                Explore Bangladesh
              </h2>
            </Reveal>
          </div>

          <div className="max-w-md lg:pb-1">
            <Reveal index={2}>
              <p className="text-base leading-relaxed text-ink-muted">
                Five places to begin. Choose a destination, then search a
                simulated journey across the network.
              </p>
            </Reveal>

            <Reveal index={3}>
              <ArrowLink href="/search" className="mt-4">
                Search all journeys
              </ArrowLink>
            </Reveal>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-14 lg:auto-rows-[20rem] lg:grid-cols-12 lg:gap-5 xl:auto-rows-[23rem]">
          <Reveal className="sm:col-span-2 lg:col-span-7 lg:row-span-2">
            <DestinationCard
              destination={DESTINATIONS[0]}
              featured
              sizes="(min-width: 1280px) 58vw, (min-width: 1024px) 58vw, 100vw"
              imageClassName="aspect-[4/5] sm:aspect-[16/10] lg:aspect-auto lg:h-full"
            />
          </Reveal>

          <Reveal className="lg:col-span-5" index={1}>
            <DestinationCard
              destination={DESTINATIONS[1]}
              sizes="(min-width: 1024px) 42vw, (min-width: 640px) 50vw, 100vw"
              imageClassName="aspect-[4/3] lg:aspect-auto lg:h-full"
            />
          </Reveal>

          <Reveal className="lg:col-span-5" index={2}>
            <DestinationCard
              destination={DESTINATIONS[2]}
              sizes="(min-width: 1024px) 42vw, (min-width: 640px) 50vw, 100vw"
              imageClassName="aspect-[4/3] lg:aspect-auto lg:h-full"
            />
          </Reveal>

          <Reveal className="lg:col-span-5" index={1}>
            <DestinationCard
              destination={DESTINATIONS[3]}
              sizes="(min-width: 1024px) 42vw, (min-width: 640px) 50vw, 100vw"
              imageClassName="aspect-[4/3] lg:aspect-auto lg:h-full"
            />
          </Reveal>

          <Reveal className="lg:col-span-7" index={2}>
            <DestinationCard
              destination={DESTINATIONS[4]}
              sizes="(min-width: 1024px) 58vw, (min-width: 640px) 50vw, 100vw"
              imageClassName="aspect-[4/3] lg:aspect-auto lg:h-full"
            />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
