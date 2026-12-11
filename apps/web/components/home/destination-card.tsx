import Image from "next/image"
import Link from "next/link"

import { AnimatedArrow } from "@/components/ui/arrow-link"
import { cn } from "@/lib/utils"

export type Destination = {
  name: string
  /** Station code used to prefill the journey search. */
  code: string
  description: string
  image: string
  imageAlt: string
  imagePosition?: string
}

type DestinationCardProps = {
  destination: Destination
  className?: string
  imageClassName?: string
  featured?: boolean
  sizes: string
}

export function DestinationCard({
  destination,
  className,
  imageClassName,
  featured = false,
  sizes,
}: DestinationCardProps) {
  return (
    <Link
      href={`/search?to=${encodeURIComponent(destination.code)}`}
      aria-label={`Explore trains to ${destination.name}`}
      className={cn(
        "group/card relative block h-full overflow-hidden rounded-3xl bg-brand shadow-card transition-shadow duration-300 hover:shadow-float focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-canvas focus-visible:outline-none",
        className
      )}
    >
      <div
        className={cn(
          "relative w-full overflow-hidden",
          imageClassName ?? "aspect-[4/3]"
        )}
      >
        <Image
          src={destination.image}
          alt={destination.imageAlt}
          fill
          sizes={sizes}
          className={cn(
            "object-cover transition-transform duration-700 ease-out group-hover/card:scale-[1.045] group-focus-visible/card:scale-[1.045] motion-reduce:transition-none motion-reduce:group-hover/card:scale-100 motion-reduce:group-focus-visible/card:scale-100",
            destination.imagePosition ?? "object-center"
          )}
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-brand via-brand/55 to-brand/5"
        />
      </div>

      <div
        className={cn(
          "absolute inset-x-0 bottom-0",
          featured ? "p-6 sm:p-8" : "p-5 sm:p-6"
        )}
      >
        <h3
          className={cn(
            "font-display leading-none tracking-[-0.02em] text-canvas",
            featured
              ? "text-3xl sm:text-4xl lg:text-[2.75rem]"
              : "text-2xl sm:text-[1.75rem]"
          )}
        >
          {destination.name}
        </h3>

        <p
          className={cn(
            "mt-2.5 max-w-[42ch] leading-relaxed text-canvas/80",
            featured ? "text-sm sm:text-base" : "line-clamp-2 text-sm"
          )}
        >
          {destination.description}
        </p>

        <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-gold sm:mt-5">
          Explore trains
          <AnimatedArrow className="group-hover/card:translate-x-1 group-focus-visible/card:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
