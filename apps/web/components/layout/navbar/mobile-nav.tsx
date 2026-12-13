"use client"

/**
 * mobile-nav.tsx — Slide-over navigation with the same verified account state
 *
 * Layer:    presentation
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Mirror the desktop account area inside the mobile sheet: skeleton while the
 *   session is unknown, sign-in/register while signed out, and identity, role,
 *   role-appropriate links, and sign-out while signed in.
 *
 * Must not
 *   - show a different identity than the desktop header (both read one provider)
 *   - leave the sheet open after sign-out, which redirects to the home page
 */

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LoaderCircle, LogOut, Menu as MenuIcon } from "lucide-react"

import {
  PRIMARY_NAV,
  ROLE_LABELS,
  accountNavForRole,
  roleHomeNav,
} from "@/components/layout/navbar/navigation"
import { NavbarIdentitySkeleton } from "@/components/layout/navbar/navbar-skeleton"
import { RailConnectMark } from "@/components/layout/navbar/rail-connect-mark"
import { UserAvatar } from "@/components/layout/navbar/user-avatar"
import { buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useAuthSession } from "@/lib/auth-session-provider"
import type { NavbarUser } from "@/lib/navbar-session"
import { cn } from "@/lib/utils"

const accountLinkClasses =
  "flex h-11 w-full items-center gap-3 rounded-lg px-2 text-sm text-ink transition-colors duration-150 hover:bg-secondary/70 focus-visible:ring-2 focus-visible:ring-emerald focus-visible:outline-none"

export function MobileNav() {
  const pathname = usePathname()
  const { status, user, isSigningOut, endSession } = useAuthSession()
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <button
            type="button"
            aria-label="Open navigation menu"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon" }),
              "size-11 rounded-xl border border-transparent text-ink transition-colors duration-200 hover:bg-secondary/70"
            )}
          />
        }
      >
        <MenuIcon className="size-5" aria-hidden="true" />
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-[min(23rem,calc(100vw-2rem))] gap-0 border-l-hairline bg-canvas p-0"
      >
        <SheetHeader className="border-b border-hairline px-5 py-4">
          <SheetTitle className="sr-only">RailConnect navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Browse the site or manage your simulated bookings.
          </SheetDescription>
          <SheetClose
            render={<Link href="/" />}
            className="flex w-fit items-center gap-2.5 rounded-xl focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 focus-visible:ring-offset-canvas focus-visible:outline-none"
          >
            <RailConnectMark className="size-9" />
            <span className="font-display text-xl font-semibold tracking-tight text-primary">
              RailConnect
            </span>
          </SheetClose>
        </SheetHeader>

        <nav aria-label="Mobile primary" className="px-3 py-4">
          <ul className="space-y-1">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon
              const active = item.isActive(pathname)

              return (
                <li key={item.label}>
                  <SheetClose
                    render={<Link href={item.href} />}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 focus-visible:ring-offset-canvas focus-visible:outline-none",
                      active
                        ? "bg-secondary text-primary"
                        : "text-ink-muted hover:bg-secondary/60 hover:text-action"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-1/2 left-0 h-6 w-0.5 -translate-y-1/2 rounded-full bg-gold transition-opacity duration-300",
                        active ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <Icon
                      className={cn(
                        "size-4.5",
                        active ? "text-emerald" : "text-ink-muted"
                      )}
                      aria-hidden="true"
                    />
                    {item.label}
                  </SheetClose>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="mt-auto border-t border-hairline p-5">
          {status === "loading" ? (
            <div role="status" aria-live="polite" aria-busy="true">
              <span className="sr-only">Checking your session</span>
              <NavbarIdentitySkeleton />
              <div aria-hidden="true" className="mt-4 space-y-2">
                <span className="block h-11 animate-pulse-soft rounded-lg bg-secondary motion-reduce:animate-none" />
                <span className="block h-11 animate-pulse-soft rounded-lg bg-secondary motion-reduce:animate-none" />
              </div>
            </div>
          ) : status === "authenticated" && user ? (
            <MobileAccount
              user={user}
              isSigningOut={isSigningOut}
              onSignOut={() => {
                setOpen(false)
                void endSession()
              }}
            />
          ) : (
            <div className="space-y-2">
              <SheetClose
                render={<Link href="/login" />}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-11 w-full rounded-lg"
                )}
              >
                Sign in
              </SheetClose>
              <SheetClose
                render={<Link href="/register" />}
                className={cn(buttonVariants(), "h-11 w-full rounded-lg")}
              >
                Create account
              </SheetClose>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function MobileAccount({
  user,
  isSigningOut,
  onSignOut,
}: {
  user: NavbarUser
  isSigningOut: boolean
  onSignOut: () => void
}) {
  const home = roleHomeNav(user.role)
  const HomeIcon = home.icon
  const links = accountNavForRole(user.role)

  return (
    <>
      <div className="flex items-center gap-3">
        <UserAvatar user={user} className="size-10" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
          <p className="truncate text-xs text-ink-muted">{user.email}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-action">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald" />
          {ROLE_LABELS[user.role]}
        </span>
      </div>

      <div className="mt-4 space-y-1">
        <SheetClose
          render={<Link href={home.href} />}
          className={accountLinkClasses}
        >
          <HomeIcon className="size-4 text-emerald" aria-hidden="true" />
          {home.label}
        </SheetClose>

        {links.map((item) => {
          const Icon = item.icon

          return (
            <SheetClose
              key={item.label}
              render={<Link href={item.href} />}
              className={accountLinkClasses}
            >
              <Icon className="size-4 text-emerald" aria-hidden="true" />
              {item.label}
            </SheetClose>
          )
        })}
      </div>

      <button
        type="button"
        disabled={isSigningOut}
        onClick={onSignOut}
        className="mt-3 flex h-11 w-full items-center gap-3 rounded-lg px-2 text-sm text-destructive transition-colors duration-150 hover:bg-destructive/10 disabled:pointer-events-none disabled:opacity-50"
      >
        {isSigningOut ? (
          <LoaderCircle
            className="size-4 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
        ) : (
          <LogOut className="size-4" aria-hidden="true" />
        )}
        {isSigningOut ? "Signing out…" : "Sign out"}
      </button>
    </>
  )
}
