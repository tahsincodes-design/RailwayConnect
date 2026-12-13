/**
 * auth-split-layout.tsx — Reusable split-screen shell for authentication pages
 *
 * Layer:    presentation (server)
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Provide the shared composition for /register and a future /login:
 *   editorial railway photography on one side, an ivory form panel on the
 *   other, and the mandatory simulation disclaimer visible beside the form.
 *
 * Must not
 *   - own form state or call the auth API
 *   - render a second h1 or a second site header
 *   - hide the disclaimer behind hover, a tooltip, or the image panel only
 */

import Image from "next/image"
import { Info, TrainFront } from "lucide-react"

import { cn } from "@/lib/utils"

const DISCLAIMER =
  "RailConnect is an independent educational project. It is not affiliated with Bangladesh Railway and does not sell official tickets. All journeys, fares, and payments are simulated."

type AuthSplitLayoutProps = {
  kicker: string
  title: string
  description: string
  children: React.ReactNode
  footer?: React.ReactNode
  image?: {
    src: string
    alt: string
    caption: string
    subcaption: string
  }
  className?: string
}

const DEFAULT_IMAGE = {
  src: "/images/hero-station.jpg",
  alt: "A train waiting beneath the steel arches of a grand station roof.",
  caption: "The journey starts before the platform.",
  subcaption:
    "A quiet carriage, a boarding call, and the country moving past the window.",
}

export function AuthSplitLayout({
  kicker,
  title,
  description,
  children,
  footer,
  image = DEFAULT_IMAGE,
  className,
}: AuthSplitLayoutProps) {
  return (
    <section
      aria-labelledby="auth-heading"
      className={cn("isolate bg-canvas", className)}
    >
      <div className="grid min-h-[calc(100svh-5rem)] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <aside className="relative min-h-[17rem] overflow-hidden bg-brand sm:min-h-[22rem] lg:min-h-0">
          <div className="absolute inset-0 animate-reveal">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="object-cover object-[center_44%]"
            />
          </div>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-brand via-brand/65 to-brand/15"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 animate-fade rounded-[1.4rem] border border-gold/35 [animation-delay:420ms] sm:inset-5 lg:inset-6"
          />

          <div className="relative flex h-full min-h-[17rem] flex-col justify-between p-6 sm:min-h-[22rem] sm:p-8 lg:min-h-full lg:p-10 xl:p-12">
            <p className="inline-flex w-fit animate-fade items-center gap-2 rounded-full border border-canvas/20 bg-brand/35 px-3 py-1.5 text-xs font-medium text-canvas/85 backdrop-blur-sm [animation-delay:240ms]">
              <TrainFront aria-hidden="true" className="size-3.5 text-gold" />
              Simulated service
            </p>

            <figure className="mt-16 max-w-md animate-rise [animation-delay:340ms] lg:mt-0">
              <div aria-hidden="true" className="h-px w-14 bg-gold" />
              <blockquote className="mt-5 font-display text-[clamp(1.9rem,3.4vw,3.1rem)] leading-[1.05] tracking-[-0.02em] text-balance text-canvas italic">
                “{image.caption}”
              </blockquote>
              <figcaption className="mt-4 max-w-[34ch] text-sm leading-relaxed text-canvas/85">
                {image.subcaption}
              </figcaption>
            </figure>
          </div>
        </aside>

        <div className="relative flex items-center justify-center bg-canvas px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
          <div className="w-full max-w-[27rem]">
            <div className="animate-rise [animation-delay:60ms]">
              <p className="flex items-center gap-3 text-sm font-medium text-action">
                <span aria-hidden="true" className="h-px w-8 bg-gold" />
                {kicker}
              </p>

              <h1
                id="auth-heading"
                className="mt-4 font-display text-[clamp(2.2rem,4.2vw,3.35rem)] leading-[1.02] tracking-[-0.025em] text-primary"
              >
                {title}
              </h1>

              <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-ink-muted sm:text-base">
                {description}
              </p>
            </div>

            <div className="mt-8 animate-rise [animation-delay:160ms]">
              {children}
            </div>

            {footer ? (
              <div className="mt-8 animate-fade [animation-delay:280ms]">
                {footer}
              </div>
            ) : null}

            <div className="mt-10 border-t border-hairline pt-5">
              <p className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-muted">
                <Info
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-action"
                />
                <span>{DISCLAIMER}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
