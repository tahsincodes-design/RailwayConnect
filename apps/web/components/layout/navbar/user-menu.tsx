"use client"

/**
 * user-menu.tsx — Authenticated account dropdown
 *
 * Layer:    presentation
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Show the verified name, role, role-appropriate dashboard link, passenger
 *   booking links, and a working sign-out action. Sign-out is delegated to the
 *   shared session provider so revocation, cache clearing, the toast, and the
 *   redirect happen in one place.
 *
 * Must not
 *   - display a role that did not come from the API session
 *   - link a role to another role's dashboard
 *   - fake a sign-out (the menu stays usable if revocation fails)
 *
 * Rules: SEC-006, SEC-008, SEC-011
 */

import Link from "next/link"
import { ChevronDown, LoaderCircle, LogOut } from "lucide-react"

import {
  ROLE_LABELS,
  accountNavForRole,
  roleHomeNav,
} from "@/components/layout/navbar/navigation"
import { UserAvatar } from "@/components/layout/navbar/user-avatar"
import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuthSession } from "@/lib/auth-session-provider"
import type { NavbarUser } from "@/lib/navbar-session"
import { cn } from "@/lib/utils"

const itemClasses =
  "group/item gap-2.5 rounded-lg px-2.5 py-2 text-ink transition-colors duration-150 data-highlighted:bg-secondary data-highlighted:text-brand focus-visible:outline-none"

const iconClasses =
  "size-4 text-emerald transition-colors duration-150 group-hover/item:text-gold group-focus/item:text-gold"

export function UserMenu({ user }: { user: NavbarUser }) {
  const { endSession, isSigningOut } = useAuthSession()

  const home = roleHomeNav(user.role)
  const HomeIcon = home.icon
  const links = accountNavForRole(user.role)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={`Account menu for ${user.name}`}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "group/account h-11 gap-2 rounded-full border border-transparent py-1 pr-3 pl-1.5 text-ink transition-[background-color,border-color] duration-200 hover:border-hairline hover:bg-secondary/70 data-popup-open:border-hairline data-popup-open:bg-secondary/60"
            )}
          />
        }
      >
        <UserAvatar
          user={user}
          className="transition-transform duration-200 ease-out group-hover/account:scale-[1.04] group-data-[popup-open]/account:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover/account:scale-100"
        />
        <span className="hidden max-w-28 truncate text-sm font-medium lg:block">
          {user.name}
        </span>
        <ChevronDown
          className="size-4 text-ink-muted transition-transform duration-200 ease-out group-data-[popup-open]/account:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-72 rounded-xl border border-hairline bg-surface p-1.5 shadow-card"
      >
        <div className="flex items-start gap-3 px-2.5 py-2.5">
          <UserAvatar user={user} className="mt-0.5 size-9" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">
              {user.name}
            </p>
            <p className="truncate text-xs text-ink-muted">{user.email}</p>
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-action">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-emerald"
              />
              {ROLE_LABELS[user.role]}
            </span>
          </div>
        </div>

        <DropdownMenuSeparator className="bg-hairline" />

        <DropdownMenuItem
          render={<Link href={home.href} />}
          className={itemClasses}
        >
          <HomeIcon className={iconClasses} aria-hidden="true" />
          {home.label}
        </DropdownMenuItem>

        {links.length > 0 ? (
          <DropdownMenuSeparator className="bg-hairline" />
        ) : null}

        {links.map((item) => {
          const Icon = item.icon

          return (
            <DropdownMenuItem
              key={item.label}
              render={<Link href={item.href} />}
              className={itemClasses}
            >
              <Icon className={iconClasses} aria-hidden="true" />
              {item.label}
            </DropdownMenuItem>
          )
        })}

        <DropdownMenuSeparator className="bg-hairline" />

        <DropdownMenuItem
          variant="destructive"
          disabled={isSigningOut}
          onClick={() => {
            void endSession()
          }}
          className="gap-2.5 rounded-lg px-2.5 py-2 transition-colors duration-150"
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
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
