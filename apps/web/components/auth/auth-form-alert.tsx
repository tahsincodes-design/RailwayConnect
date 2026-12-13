"use client"

import { CircleAlert } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

/** Form-level failure notice. The alert has an implicit `role="alert"`. */
export function AuthFormAlert({
  message,
  title = "Could not sign you in",
}: {
  message: string
  title?: string
}) {
  return (
    <Alert
      variant="destructive"
      className="animate-fade rounded-xl border-destructive/25 bg-destructive/5 px-3.5 py-3"
    >
      <CircleAlert aria-hidden="true" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}
