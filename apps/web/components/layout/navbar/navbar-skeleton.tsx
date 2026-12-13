/**
 * navbar-skeleton.tsx — Session loading placeholders
 *
 * Layer:    presentation
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Occupy the exact space of the final account controls while the verified
 *   session is unknown, so the header never jumps between signed-out and
 *   signed-in states. Sizes mirror `UserMenu` and the mobile identity block.
 *
 * Must not
 *   - imply a signed-in user
 *   - announce duplicate status messages (visuals are aria-hidden; the caller
 *     owns the one accessible "checking" message)
 */

import { cn } from "@/lib/utils"

const bone = "animate-pulse-soft rounded-full bg-secondary motion-reduce:animate-none"

export function NavbarAccountSkeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex h-11 items-center gap-2 pr-2", className)}
    >
      <span className={cn(bone, "size-8")} />
      <span className={cn(bone, "hidden h-3 w-20 xl:block")} />
      <span className={cn(bone, "size-4")} />
    </span>
  )
}

export function NavbarIdentitySkeleton() {
  return (
    <div aria-hidden="true" className="flex items-center gap-3">
      <span className={cn(bone, "size-10")} />
      <div className="flex-1 space-y-2">
        <span className={cn(bone, "block h-3 w-28")} />
        <span className={cn(bone, "block h-2.5 w-40 max-w-full")} />
      </div>
    </div>
  )
}
