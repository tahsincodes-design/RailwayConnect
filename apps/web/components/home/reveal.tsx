"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

type RevealProps = {
  children: React.ReactNode
  index?: number
  className?: string
}

/**
 * Progressive-enhancement reveal. Content is visible by default so the page
 * still works without JavaScript; the effect only hides cards that start below
 * the fold, then reveals them once they enter the viewport.
 */
export function Reveal({ children, index = 0, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current

    if (!element) {
      return
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return
    }

    if (!("IntersectionObserver" in window)) {
      return
    }

    // Leave anything already on screen visible. This avoids hiding content
    // after first paint for people who load the page mid-scroll.
    if (element.getBoundingClientRect().top < window.innerHeight * 0.9) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          element.dataset.reveal = "revealed"
          observer.disconnect()
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
    )

    const revealOnFocus = () => {
      element.dataset.reveal = "revealed"
      observer.disconnect()
    }

    element.dataset.reveal = "hidden"
    element.addEventListener("focusin", revealOnFocus)
    observer.observe(element)

    return () => {
      observer.disconnect()
      element.removeEventListener("focusin", revealOnFocus)
      delete element.dataset.reveal
    }
  }, [])

  return (
    <div
      ref={ref}
      className={cn(
        "transition-[opacity,transform] duration-700 ease-out data-[reveal=hidden]:translate-y-5 data-[reveal=hidden]:opacity-0",
        className
      )}
      style={{ transitionDelay: `${index * 70}ms` }}
    >
      {children}
    </div>
  )
}
