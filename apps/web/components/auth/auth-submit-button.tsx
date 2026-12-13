"use client"

import type { ReactNode } from "react"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type AuthSubmitButtonProps = {
  pending: boolean
  pendingLabel: string
  children: ReactNode
  className?: string
}

/** Submit action with a stable-width loading state and busy announcement. */
export function AuthSubmitButton({
  pending,
  pendingLabel,
  children,
  className,
}: AuthSubmitButtonProps) {
  return (
    <Button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={cn(
        "h-12 w-full gap-2 rounded-xl text-sm font-medium shadow-soft transition-[background-color,box-shadow,transform] duration-200 hover:shadow-card active:translate-y-px disabled:shadow-none",
        className
      )}
    >
      {pending ? (
        <>
          <Loader2
            aria-hidden="true"
            className="size-4 animate-spin motion-reduce:animate-none"
          />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  )
}
