import Link from "next/link"
import {
  Compass,
  Info,
  LifeBuoy,
  TrainFront,
  type LucideIcon,
} from "lucide-react"

import { RailConnectMark } from "@/components/layout/navbar/rail-connect-mark"

type FooterLink = {
  label: string
  href: string
}

type FooterColumnProps = {
  id: string
  title: string
  icon: LucideIcon
  links: FooterLink[]
  showTrainIcon?: boolean
  className?: string
}

const QUICK_LINKS: FooterLink[] = [
  { label: "Home", href: "/" },
  { label: "Find trains", href: "/search" },
  { label: "Sign in", href: "/login" },
  { label: "Create account", href: "/register" },
]

const POPULAR_ROUTES: FooterLink[] = [
  { label: "Dhaka to Chattogram", href: "/search?from=DHKA&to=CTG" },
  { label: "Dhaka to Sylhet", href: "/search?from=DHKA&to=SYLT" },
  { label: "Dhaka to Rajshahi", href: "/search?from=DHKA&to=RJSH" },
  { label: "Dhaka to Cox's Bazar", href: "/search?from=DHKA&to=CXBZ" },
]

const SUPPORT_LINKS: FooterLink[] = [
  { label: "Manage a booking", href: "/dashboard/bookings" },
  { label: "View your profile", href: "/dashboard/profile" },
  { label: "Sign in for support", href: "/login" },
]

const DISCLAIMER =
  "RailConnect is an independent educational project. It is not affiliated with Bangladesh Railway and does not sell official tickets. All journeys, fares, and payments are simulated."

const footerLinkClasses =
  "group/link inline-flex min-h-11 items-center gap-2.5 text-sm text-canvas/70 transition-colors duration-200 hover:text-gold focus-visible:rounded-sm focus-visible:text-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand focus-visible:outline-none"

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-canvas/10 bg-brand text-canvas">
      <h2 className="sr-only">RailConnect footer</h2>
      <div className="page-shell py-16 sm:py-20">
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.75fr_1fr_0.85fr] lg:gap-x-12">
          <div className="sm:col-span-2 lg:col-span-1 lg:pr-6">
            <Link
              href="/"
              aria-label="RailConnect home"
              className="group flex w-fit items-center gap-2.5 rounded-xl focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand focus-visible:outline-none"
            >
              <RailConnectMark
                tone="ivory"
                className="size-10 transition-transform duration-300 ease-out group-hover:-rotate-3 motion-reduce:transition-none"
              />
              <span className="font-display text-2xl font-semibold tracking-tight text-canvas">
                RailConnect
              </span>
            </Link>

            <p className="mt-5 max-w-[38ch] text-sm leading-relaxed text-canvas/65">
              A simulated railway booking experience for Bangladesh. Search
              journeys, compare classes, and see how a booking comes together.
            </p>

            <p className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-gold/90">
              <TrainFront aria-hidden="true" className="size-4" />
              Demonstration service
            </p>
          </div>

          <FooterColumn
            id="footer-quick-links"
            title="Explore RailConnect"
            icon={Compass}
            links={QUICK_LINKS}
          />

          <FooterColumn
            id="footer-popular-routes"
            title="Popular railway routes"
            icon={TrainFront}
            links={POPULAR_ROUTES}
            showTrainIcon
          />

          <FooterColumn
            id="footer-support"
            title="Passenger support"
            icon={LifeBuoy}
            links={SUPPORT_LINKS}
            className="sm:col-span-2 lg:col-span-1"
          />
        </div>

        <div className="mt-14 border-t border-canvas/15 pt-6 sm:mt-16">
          <div className="flex gap-3">
            <Info
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-gold"
            />
            <p className="max-w-[78ch] text-xs leading-relaxed text-canvas/60">
              {DISCLAIMER}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-2 text-xs text-canvas/50 sm:flex-row sm:items-center sm:justify-between">
            <p>© {year} RailConnect. All rights reserved.</p>
            <p>Independent educational project.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({
  id,
  title,
  icon: Icon,
  links,
  showTrainIcon = false,
  className,
}: FooterColumnProps) {
  return (
    <div className={className}>
      <h3
        id={id}
        className="flex items-center gap-2 font-heading text-sm font-semibold text-canvas"
      >
        <Icon aria-hidden="true" className="size-4 text-gold" />
        {title}
      </h3>

      <nav aria-labelledby={id} className="mt-3">
        <ul className="flex flex-col">
          {links.map((link) => (
            <li key={link.href + link.label}>
              <Link href={link.href} className={footerLinkClasses}>
                {showTrainIcon ? (
                  <TrainFront
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-gold/70"
                  />
                ) : null}
                <span className="relative">
                  {link.label}
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-gold transition-transform duration-200 ease-out group-hover/link:scale-x-100 group-focus-visible/link:scale-x-100 motion-reduce:transition-none"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
