"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { buttonVariants } from "@/components/ui/button"
import { PRIMARY_NAV } from "@/components/layout/navbar/navigation"
import { MobileNav } from "@/components/layout/navbar/mobile-nav"
import { RailConnectMark } from "@/components/layout/navbar/rail-connect-mark"
import { UserMenu } from "@/components/layout/navbar/user-menu"
import type { NavbarUser } from "@/lib/navbar-session"
import { cn } from "@/lib/utils"

const navLinkClasses =
  "group relative flex h-20 items-center px-3.5 text-sm font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 focus-visible:ring-offset-canvas focus-visible:outline-none"

export function SiteHeader({ user }: { user: NavbarUser | null }) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12)
    }

    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })

    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,box-shadow,backdrop-filter] duration-300 ease-out",
        scrolled
          ? "border-hairline/90 bg-canvas/95 shadow-soft backdrop-blur-md"
          : "border-hairline/50 bg-canvas/85 backdrop-blur-sm"
      )}
    >
      <div className="page-shell grid h-20 grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <Link
          href="/"
          aria-label="RailConnect home"
          className="group flex w-fit items-center gap-2.5 rounded-xl focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 focus-visible:ring-offset-canvas focus-visible:outline-none"
        >
          <RailConnectMark className="size-9 transition-transform duration-300 ease-out group-hover:-rotate-3" />
          <span className="font-display text-xl font-semibold tracking-tight text-primary sm:text-2xl">
            RailConnect
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden justify-center lg:flex">
          <ul className="flex items-center">
            {PRIMARY_NAV.map((item) => {
              const active = item.isActive(pathname)

              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      navLinkClasses,
                      active
                        ? "text-primary"
                        : "text-ink-muted hover:text-action"
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-3.5 bottom-0 h-0.5 origin-left rounded-full bg-gold transition-transform duration-300 ease-out",
                        active
                          ? "scale-x-100"
                          : "scale-x-0 group-hover:scale-x-50"
                      )}
                    />
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-2">
          <div className="hidden items-center gap-1.5 lg:flex">
            {user ? (
              <UserMenu user={user} />
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: "ghost" }),
                    "h-11 rounded-lg px-4 text-sm font-medium text-ink hover:bg-secondary/70 hover:text-brand"
                  )}
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className={cn(
                    buttonVariants(),
                    "h-11 rounded-lg px-5 text-sm font-medium"
                  )}
                >
                  Create account
                </Link>
              </>
            )}
          </div>

          <div className="lg:hidden">
            <MobileNav user={user} />
          </div>
        </div>
      </div>
    </header>
  )
}
