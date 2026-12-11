import Link from "next/link"
import { ArrowRight } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

type ArrowLinkProps = {
  href: string
  children: ReactNode
  className?: string
  ariaLabel?: string
  tone?: "on-light" | "on-dark"
}

type AnimatedArrowProps = {
  className?: string
}

export function AnimatedArrow({ className }: AnimatedArrowProps) {
  return (
    <ArrowRight
      aria-hidden="true"
      className={cn(
        "size-4 shrink-0 transition-transform duration-300 ease-out motion-reduce:transition-none",
        className
      )}
    />
  )
}

export function ArrowLink({
  href,
  children,
  className,
  ariaLabel,
  tone = "on-light",
}: ArrowLinkProps) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={cn(
        "group/link inline-flex items-center gap-2 text-sm font-medium underline-offset-4 transition-colors duration-200 focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:outline-none",
        tone === "on-dark"
          ? "text-canvas hover:text-gold focus-visible:ring-gold focus-visible:ring-offset-brand"
          : "text-action hover:text-brand focus-visible:ring-emerald focus-visible:ring-offset-canvas",
        className
      )}
    >
      <span>{children}</span>
      <AnimatedArrow className="group-hover/link:translate-x-1 group-focus-visible/link:translate-x-1" />
    </Link>
  )
}
