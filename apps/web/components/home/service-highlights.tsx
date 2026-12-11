import {
  Armchair,
  ShieldCheck,
  TicketCheck,
  TrainFront,
  type LucideIcon,
} from "lucide-react"

import { Reveal } from "@/components/home/reveal"

type ServiceHighlight = {
  title: string
  description: string
  icon: LucideIcon
}

const SERVICE_HIGHLIGHTS: ServiceHighlight[] = [
  {
    icon: ShieldCheck,
    title: "Secure booking",
    description:
      "Your account, booking, and payment records stay tied to you, with access checked on the server.",
  },
  {
    icon: Armchair,
    title: "Flexible seat selection",
    description:
      "Choose the class and the seat that fit the segment you are actually travelling.",
  },
  {
    icon: TicketCheck,
    title: "Digital tickets",
    description:
      "Every confirmed booking comes with a digital ticket you can reopen whenever you need it.",
  },
  {
    icon: TrainFront,
    title: "Simple reservation experience",
    description:
      "A short, guided path from search to a held seat, with the next step always in view.",
  },
]

export function ServiceHighlights() {
  return (
    <section
      aria-labelledby="service-highlights-heading"
      className="border-y border-hairline/70 bg-surface-secondary"
    >
      <div className="page-shell py-16 sm:py-20 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.6fr)] lg:gap-20">
          <header className="max-w-md">
            <span aria-hidden="true" className="block h-px w-12 bg-gold" />
            <h2
              id="service-highlights-heading"
              className="mt-5 font-heading text-3xl leading-tight font-semibold text-primary sm:text-4xl"
            >
              Everything the journey needs.
            </h2>
            <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-ink-muted">
              The parts of booking that should simply work, from your first
              search to the ticket you keep.
            </p>
          </header>

          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {SERVICE_HIGHLIGHTS.map((highlight, index) => {
              const Icon = highlight.icon

              return (
                <li
                  key={highlight.title}
                  className="border-t border-hairline/90 pt-6"
                >
                  <Reveal index={index}>
                    <span className="flex size-11 items-center justify-center rounded-full border border-hairline bg-surface text-action shadow-soft">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <h3 className="mt-4 font-heading text-lg font-semibold text-primary">
                      {highlight.title}
                    </h3>
                    <p className="mt-1.5 max-w-[36ch] text-sm leading-relaxed text-ink-muted">
                      {highlight.description}
                    </p>
                  </Reveal>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
