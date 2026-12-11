"use client"

import Link from "next/link"
import { ChevronDown, LogOut } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ACCOUNT_NAV } from "@/components/layout/navbar/navigation"
import { UserAvatar } from "@/components/layout/navbar/user-avatar"
import type { NavbarUser } from "@/lib/navbar-session"
import { cn } from "@/lib/utils"

export function UserMenu({
  user,
  onSignOut,
}: {
  user: NavbarUser
  onSignOut?: () => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label="Open account menu"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "h-11 gap-2 rounded-full border border-transparent py-1 pr-3 pl-1.5 text-ink transition-colors duration-200 hover:border-hairline hover:bg-secondary/70"
            )}
          />
        }
      >
        <UserAvatar user={user} />
        <span className="hidden max-w-28 truncate text-sm font-medium xl:block">
          {user.name}
        </span>
        <ChevronDown className="size-4 text-ink-muted" aria-hidden="true" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-64 rounded-xl border border-hairline bg-surface p-1.5 shadow-card"
      >
        <div className="px-2.5 py-2">
          <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
          <p className="truncate text-xs text-ink-muted">{user.email}</p>
        </div>

        <DropdownMenuSeparator className="bg-hairline" />

        {ACCOUNT_NAV.map((item) => {
          const Icon = item.icon

          return (
            <DropdownMenuItem
              key={item.label}
              render={<Link href={item.href} />}
              className="gap-2.5 rounded-lg px-2.5 py-2 text-ink transition-colors duration-150"
            >
              <Icon className="size-4 text-emerald" aria-hidden="true" />
              {item.label}
            </DropdownMenuItem>
          )
        })}

        <DropdownMenuSeparator className="bg-hairline" />

        <DropdownMenuItem
          variant="destructive"
          // Session sign-out is wired once Better Auth is connected through
          // getNavbarSession. Until then the action is visibly unavailable.
          disabled={!onSignOut}
          onClick={onSignOut}
          className="gap-2.5 rounded-lg px-2.5 py-2"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
