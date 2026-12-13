import type { ReactNode } from "react"

/**
 * protected-placeholder.tsx — Minimal authenticated shell for role dashboards
 *
 * Layer:    presentation
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Render the small, no-business-logic placeholder that proves a protected
 *   route is reachable only by the intended role. Real dashboards replace this
 *   content in later milestones; the route matrix and guard stay the same.
 *
 * Must not
 *   - fetch or display sensitive data
 *   - perform authorization (the layout already did it)
 */

export function ProtectedPlaceholder({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-16">
      <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">
        {eyebrow}
      </p>
      <h1 className="mt-3 font-display text-3xl text-ink sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
        {description}
      </p>
      {children ? <div className="mt-8">{children}</div> : null}
    </main>
  )
}
